import { NextResponse } from 'next/server';
import { getAvailabilityProviderList, normalizeMedia, tmdbFetch } from '@/lib/tmdb';
import type { MediaFilter, MediaSummary } from '@/lib/types';
import { DEFAULT_COUNTRY } from '@/lib/countries';

export const dynamic = 'force-dynamic';

type TmdbMultiSearchResponse = {
  results?: unknown[];
};

function numberParam(value: string | null) {
  if (!value) return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.trim();
    const type = (searchParams.get('type') || 'all') as MediaFilter;
    const region = (searchParams.get('country') || DEFAULT_COUNTRY).toUpperCase();
    const providerId = numberParam(searchParams.get('provider'));
    const yearMin = numberParam(searchParams.get('yearMin'));
    const yearMax = numberParam(searchParams.get('yearMax'));

    if (!query || query.length < 2) {
      return NextResponse.json({ results: [], checkedRegion: region });
    }

    const data = await tmdbFetch<TmdbMultiSearchResponse>('/search/multi', {
      query,
      include_adult: false,
      language: 'en-US',
      page: 1
    });

    const normalized = (data.results || [])
      .map((item) => normalizeMedia(item as Parameters<typeof normalizeMedia>[0]))
      .filter((item): item is MediaSummary => Boolean(item))
      .filter((item) => type === 'all' || item.mediaType === type)
      .filter((item) => {
        const year = Number(item.year);
        if (!Number.isFinite(year)) return true;
        if (yearMin && year < yearMin) return false;
        if (yearMax && year > yearMax) return false;
        return true;
      })
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 14);

    const enriched = await Promise.all(
      normalized.map(async (item) => {
        try {
          const providersInRegion = await getAvailabilityProviderList(item.mediaType, item.id, region);
          return { ...item, providersInRegion };
        } catch {
          return { ...item, providersInRegion: [] };
        }
      })
    );

    const results = providerId
      ? enriched.filter((item) => item.providersInRegion?.some((provider) => provider.providerId === providerId))
      : enriched;

    return NextResponse.json({ results, checkedRegion: region });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown search error.';
    return NextResponse.json({ error: message, results: [] }, { status: 500 });
  }
}
