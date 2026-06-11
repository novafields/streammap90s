import { NextResponse } from 'next/server';
import { getDetail } from '@/lib/tmdb';
import type { MediaType } from '@/lib/types';
import { DEFAULT_COUNTRY } from '@/lib/countries';

export const dynamic = 'force-dynamic';

type RouteContext = {
  params: {
    mediaType: MediaType;
    id: string;
  };
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const { searchParams } = new URL(request.url);
    const region = (searchParams.get('country') || DEFAULT_COUNTRY).toUpperCase();
    const mediaType = context.params.mediaType;
    const id = Number(context.params.id);

    if ((mediaType !== 'movie' && mediaType !== 'tv') || !Number.isFinite(id)) {
      return NextResponse.json({ error: 'Invalid title request.' }, { status: 400 });
    }

    const detail = await getDetail(mediaType, id, region);
    return NextResponse.json({ detail });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load title details.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
