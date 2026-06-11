export type MediaType = 'movie' | 'tv';
export type MediaFilter = 'all' | MediaType;

export type Provider = {
  providerId: number;
  providerName: string;
  logoPath: string | null;
  displayPriority: number;
  accessType?: 'subscription' | 'free' | 'ads' | 'rent' | 'buy';
};

export type AvailabilityGroups = {
  region: string;
  link: string | null;
  stream: Provider[];
  rent: Provider[];
  buy: Provider[];
  lastChecked: string;
};

export type MediaSummary = {
  id: number;
  mediaType: MediaType;
  title: string;
  year: string;
  releaseDate: string;
  posterPath: string | null;
  backdropPath: string | null;
  overview: string;
  voteAverage: number;
  popularity: number;
  providersInRegion?: Provider[];
};

export type MediaDetail = MediaSummary & {
  runtime: number | null;
  seasons: number | null;
  genres: string[];
  tagline: string | null;
  externalIds: {
    imdbId?: string | null;
    tvdbId?: number | null;
    wikidataId?: string | null;
  };
  availability: AvailabilityGroups;
};

export type CountryOption = {
  code: string;
  name: string;
};
