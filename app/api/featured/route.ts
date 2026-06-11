import { NextResponse } from 'next/server';
import { normalizeMedia, tmdbFetch } from '@/lib/tmdb';
import type { MediaSummary } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type TrendingResponse = {
  results?: unknown[];
};

function shuffle<T>(items: T[]) {
  return [...items]
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
}

export async function GET() {
  try {
    // Pull from different TMDb trending pages on each request so the shelf does
    // not always repeat the same highest-ranked titles after every deploy.
    const firstPage = Math.floor(Math.random() * 8) + 1;
    const secondPage = firstPage === 8 ? 1 : firstPage + 1;
    const [first, second] = await Promise.all([
      tmdbFetch<TrendingResponse>('/trending/all/week', {
        language: 'en-US',
        page: firstPage
      }),
      tmdbFetch<TrendingResponse>('/trending/all/week', {
        language: 'en-US',
        page: secondPage
      })
    ]);

    const seen = new Set<string>();
    const results = shuffle([...(first.results || []), ...(second.results || [])])
      .map((item) => normalizeMedia(item as Parameters<typeof normalizeMedia>[0]))
      .filter((item): item is MediaSummary => Boolean(item))
      .filter((item) => Boolean(item.posterPath))
      .filter((item) => {
        const key = `${item.mediaType}-${item.id}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 14);

    return NextResponse.json(
      { results, seedPages: [firstPage, secondPage] },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load featured titles.';
    return NextResponse.json({ error: message, results: [] }, { status: 500 });
  }
}
