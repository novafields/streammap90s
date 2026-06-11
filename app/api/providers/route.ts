import { NextResponse } from 'next/server';
import { providerCatalog } from '@/lib/tmdb';
import { DEFAULT_COUNTRY } from '@/lib/countries';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const region = (searchParams.get('country') || DEFAULT_COUNTRY).toUpperCase();
    const providers = await providerCatalog(region);
    return NextResponse.json({ providers, checkedRegion: region });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load providers.';
    return NextResponse.json({ error: message, providers: [] }, { status: 500 });
  }
}
