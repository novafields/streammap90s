import type { AvailabilityGroups, MediaDetail, MediaSummary, MediaType, Provider } from './types';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

type TmdbMedia = {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  vote_average?: number;
  popularity?: number;
};

type TmdbProvider = {
  provider_id: number;
  provider_name: string;
  logo_path?: string | null;
  display_priority?: number;
};

type WatchProviderRegion = {
  link?: string;
  flatrate?: TmdbProvider[];
  free?: TmdbProvider[];
  ads?: TmdbProvider[];
  rent?: TmdbProvider[];
  buy?: TmdbProvider[];
};

type WatchProviderResponse = {
  results?: Record<string, WatchProviderRegion>;
};

type TmdbDetails = TmdbMedia & {
  runtime?: number | null;
  episode_run_time?: number[];
  number_of_seasons?: number;
  tagline?: string | null;
  genres?: Array<{ id: number; name: string }>;
  external_ids?: {
    imdb_id?: string | null;
    tvdb_id?: number | null;
    wikidata_id?: string | null;
  };
};

function token() {
  // The app expects TMDB_BEARER_TOKEN. The fallback keeps older deployments working.
  const value = process.env.TMDB_BEARER_TOKEN || process.env.TMDB_READ_ACCESS_TOKEN;
  if (!value) {
    throw new Error('Missing TMDB_BEARER_TOKEN. Add your TMDb API Read Access Token to .env.local or your hosting environment.');
  }
  return value.replace(/^Bearer\s+/i, '').trim();
}

export async function tmdbFetch<T>(path: string, params: Record<string, string | number | boolean | undefined> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE_URL}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  });

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token()}`,
      accept: 'application/json'
    },
    next: { revalidate: 900 }
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`TMDb request failed ${response.status}: ${body}`);
  }

  return response.json() as Promise<T>;
}

export function normalizeMedia(item: TmdbMedia): MediaSummary | null {
  const mediaType = item.media_type as MediaType | undefined;
  if (mediaType !== 'movie' && mediaType !== 'tv') return null;

  const releaseDate = mediaType === 'movie' ? item.release_date || '' : item.first_air_date || '';

  return {
    id: item.id,
    mediaType,
    title: mediaType === 'movie' ? item.title || 'Untitled movie' : item.name || 'Untitled series',
    year: releaseDate ? releaseDate.slice(0, 4) : 'Unknown',
    releaseDate,
    posterPath: item.poster_path || null,
    backdropPath: item.backdrop_path || null,
    overview: item.overview || 'No overview is available from TMDb.',
    voteAverage: item.vote_average || 0,
    popularity: item.popularity || 0
  };
}

function providerKey(provider: Provider) {
  return `${provider.providerId}:${provider.accessType || ''}`;
}

function convertProviders(items: TmdbProvider[] | undefined, accessType: Provider['accessType']): Provider[] {
  return (items || []).map((provider) => ({
    providerId: provider.provider_id,
    providerName: provider.provider_name,
    logoPath: provider.logo_path || null,
    displayPriority: provider.display_priority ?? 999,
    accessType
  }));
}

function uniqueProviders(providers: Provider[]) {
  const seen = new Set<string>();
  return providers
    .filter((provider) => {
      const key = providerKey(provider);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.displayPriority - b.displayPriority || a.providerName.localeCompare(b.providerName));
}

export async function getAvailability(mediaType: MediaType, id: number, region: string): Promise<AvailabilityGroups> {
  const providers = await tmdbFetch<WatchProviderResponse>(`/${mediaType}/${id}/watch/providers`);
  const country = region.toUpperCase();
  const selected = providers.results?.[country];
  const now = new Date().toISOString();

  if (!selected) {
    return { region: country, link: null, stream: [], rent: [], buy: [], lastChecked: now };
  }

  return {
    region: country,
    link: selected.link || null,
    stream: uniqueProviders([
      ...convertProviders(selected.flatrate, 'subscription'),
      ...convertProviders(selected.free, 'free'),
      ...convertProviders(selected.ads, 'ads')
    ]),
    rent: uniqueProviders(convertProviders(selected.rent, 'rent')),
    buy: uniqueProviders(convertProviders(selected.buy, 'buy')),
    lastChecked: now
  };
}

export async function getAvailabilityProviderList(mediaType: MediaType, id: number, region: string) {
  const availability = await getAvailability(mediaType, id, region);
  return uniqueProviders([...availability.stream, ...availability.rent, ...availability.buy]);
}

export async function getDetail(mediaType: MediaType, id: number, region: string): Promise<MediaDetail> {
  const details = await tmdbFetch<TmdbDetails>(`/${mediaType}/${id}`, {
    append_to_response: 'external_ids',
    language: 'en-US'
  });
  const summary = normalizeMedia({ ...details, media_type: mediaType });
  if (!summary) throw new Error('Unsupported media type.');

  const availability = await getAvailability(mediaType, id, region);

  return {
    ...summary,
    runtime: mediaType === 'movie' ? details.runtime || null : details.episode_run_time?.[0] || null,
    seasons: mediaType === 'tv' ? details.number_of_seasons || null : null,
    genres: details.genres?.map((genre) => genre.name) || [],
    tagline: details.tagline || null,
    externalIds: {
      imdbId: details.external_ids?.imdb_id || null,
      tvdbId: details.external_ids?.tvdb_id || null,
      wikidataId: details.external_ids?.wikidata_id || null
    },
    availability
  };
}

export async function providerCatalog(region: string) {
  const country = region.toUpperCase();
  const [movie, tv] = await Promise.all([
    tmdbFetch<{ results?: TmdbProvider[] }>('/watch/providers/movie', { watch_region: country, language: 'en-US' }),
    tmdbFetch<{ results?: TmdbProvider[] }>('/watch/providers/tv', { watch_region: country, language: 'en-US' })
  ]);

  const providers = [...(movie.results || []), ...(tv.results || [])].map((provider) => ({
    providerId: provider.provider_id,
    providerName: provider.provider_name,
    logoPath: provider.logo_path || null,
    displayPriority: provider.display_priority ?? 999
  }));

  const seen = new Map<number, Provider>();
  providers.forEach((provider) => {
    const current = seen.get(provider.providerId);
    if (!current || provider.displayPriority < current.displayPriority) seen.set(provider.providerId, provider);
  });

  return Array.from(seen.values()).sort((a, b) => a.displayPriority - b.displayPriority || a.providerName.localeCompare(b.providerName));
}
