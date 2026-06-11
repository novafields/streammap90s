"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Archive, Globe2, HardDrive } from "lucide-react";
import SearchDock from "./SearchDock";
import ResultsWall from "./ResultsWall";
import FeaturedStrip from "./FeaturedStrip";
import DetailPanel from "./DetailPanel";
import { COUNTRIES, DEFAULT_COUNTRY } from "@/lib/countries";
import type {
  MediaDetail,
  MediaFilter,
  MediaSummary,
  Provider,
} from "@/lib/types";

type SearchResponse = {
  results: MediaSummary[];
  error?: string;
};

type DetailResponse = {
  detail?: MediaDetail;
  error?: string;
};

function shuffleTitles(items: MediaSummary[]) {
  return [...items]
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
}

export default function StreamMapApp() {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [type, setType] = useState<MediaFilter>("all");
  const [provider, setProvider] = useState("");
  const [yearMin, setYearMin] = useState("");
  const [yearMax, setYearMax] = useState("");
  const [results, setResults] = useState<MediaSummary[]>([]);
  const [featured, setFeatured] = useState<MediaSummary[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [selected, setSelected] = useState<MediaSummary | null>(null);
  const [detail, setDetail] = useState<MediaDetail | null>(null);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  const countryName = useMemo(
    () => COUNTRIES.find((item) => item.code === country)?.name || country,
    [country],
  );
  const featuredWithPosters = useMemo(
    () => featured.filter((item) => item.posterPath).slice(0, 10),
    [featured],
  );
  const hasQuery = query.trim().length > 0;

  useEffect(() => {
    async function loadFeatured() {
      try {
        const response = await fetch(`/api/featured?refresh=${Date.now()}`, {
          cache: "no-store",
        });
        const data = (await response.json()) as SearchResponse;
        if (data.error) setStatus(data.error);
        setFeatured(shuffleTitles(data.results || []));
      } catch {
        setStatus(
          "Featured titles could not load. Check that TMDB_BEARER_TOKEN is configured.",
        );
      }
    }
    loadFeatured();
  }, []);

  useEffect(() => {
    async function loadProviders() {
      try {
        const response = await fetch(`/api/providers?country=${country}`);
        const data = (await response.json()) as {
          providers?: Provider[];
          error?: string;
        };
        setProviders(data.providers || []);
      } catch {
        setProviders([]);
      }
    }
    setProvider("");
    loadProviders();
  }, [country]);

  const runSearch = useCallback(async () => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    setLoadingSearch(true);
    setStatus(null);

    const params = new URLSearchParams({ q: trimmed, country, type });
    if (provider) params.set("provider", provider);
    if (yearMin) params.set("yearMin", yearMin);
    if (yearMax) params.set("yearMax", yearMax);

    try {
      const response = await fetch(`/api/search?${params.toString()}`);
      const data = (await response.json()) as SearchResponse;
      if (data.error) setStatus(data.error);
      setResults(data.results || []);
    } catch {
      setStatus(
        "Search failed. Confirm the server-side TMDb token is configured and redeploy.",
      );
      setResults([]);
    } finally {
      setLoadingSearch(false);
    }
  }, [query, country, type, provider, yearMin, yearMax]);

  useEffect(() => {
    if (query.trim().length < 2) return;
    const timeout = window.setTimeout(() => {
      runSearch();
    }, 520);
    return () => window.clearTimeout(timeout);
  }, [query, country, type, provider, yearMin, yearMax, runSearch]);

  async function openDetail(item: MediaSummary) {
    setSelected(item);
    setDetail(null);
    setDetailError(null);
    setLoadingDetail(true);

    try {
      const response = await fetch(
        `/api/title/${item.mediaType}/${item.id}?country=${country}`,
      );
      const data = (await response.json()) as DetailResponse;
      if (!response.ok || data.error)
        throw new Error(data.error || "Title details failed.");
      setDetail(data.detail || null);
    } catch (error) {
      setDetailError(
        error instanceof Error
          ? error.message
          : "Could not load title details.",
      );
    } finally {
      setLoadingDetail(false);
    }
  }

  return (
    <main className="retro-page-shell text-[#111]">
      <div className="relative z-10 archive-container py-2 sm:py-5">
        <header className="retro-window overflow-hidden">
          <div className="retro-titlebar flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs sm:px-4">
            <div className="flex min-w-0 items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center border-[3px] border-[#111] bg-[#ffef28] text-[#111] shadow-[3px_3px_0_#111]">
                <Archive size={17} />
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-black tracking-[-0.05em] sm:text-2xl">
                  StreamMap 99
                </h1>
                <p className="hidden text-[10px] font-black uppercase tracking-[0.18em] sm:block">
                  World wide video availability index
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-2 text-[11px]">
              <span className="live-tag whitespace-nowrap px-2 py-1" aria-label="TMDb live data status">
                TMDb Live
              </span>
              <label className="region-switch relative flex shrink-0 items-center gap-1 whitespace-nowrap bg-[#fffdf2] px-2 py-1">
                <Globe2 size={12} aria-hidden="true" />
                {/* Long country names blow up the titlebar on phones, so we
                    show the compact code there and the full name from sm: up. */}
                <span className="sm:hidden">{country}</span>
                <span className="hidden max-w-[11rem] truncate sm:inline">
                  {countryName}
                </span>
                <select
                  value={country}
                  onChange={(event) => setCountry(event.target.value)}
                  aria-label="Change country"
                  className="absolute inset-0 cursor-pointer opacity-0"
                >
                  {COUNTRIES.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </label>
              <span className="hidden whitespace-nowrap px-2 py-1 font-bold lg:inline">
                No scraped providers
              </span>
            </div>
          </div>

          <div
            className="grid gap-4 bg-[#fffdf2] p-3 sm:p-4 lg:grid-cols-[1.05fr_0.95fr] lg:p-5"
          >
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="min-w-0"
            >
              <div className="loud-panel overflow-hidden p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.16em]">
                  <span className="sticker-badge px-2 py-1">
                    Public access terminal
                  </span>
                  <span className="slanted-tab px-3 py-1">
                    <span>{countryName} default</span>
                  </span>
                  <span className="border-[3px] border-[#111] bg-[#22a7ff] px-2 py-1 font-black shadow-[3px_3px_0_#111]">
                    Since 1999
                  </span>
                </div>
                <h2 className="headline-99 max-w-3xl text-4xl font-black leading-[0.9] sm:text-6xl lg:text-7xl">
                  Search the web video catalogue.
                </h2>
                <p className="mt-5 max-w-2xl border-[3px] border-[#111] bg-[#fffdf2] p-3 text-sm font-bold leading-6 shadow-[4px_4px_0_#111] sm:text-base">
                  Find movies and TV shows, then check verified TMDb streaming,
                  rental, and purchase listings by country.
                </p>
              </div>
            </motion.section>

            <SearchDock
                query={query}
                setQuery={setQuery}
                country={country}
                setCountry={setCountry}
                countries={COUNTRIES}
                type={type}
                setType={setType}
                provider={provider}
                setProvider={setProvider}
                providers={providers}
                yearMin={yearMin}
                setYearMin={setYearMin}
                yearMax={yearMax}
                setYearMax={setYearMax}
                onSubmit={runSearch}
                loading={loadingSearch}
              />
          </div>

          <div className="status-bar flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[11px] font-bold sm:px-4">
            <span className="flex items-center gap-1">
              <HardDrive size={13} /> Provider data from TMDb watch providers
              only.
            </span>
            <span>
              {loadingSearch
                ? "Searching archive..."
                : hasQuery
                  ? `Query: ${query.trim()}`
                  : "Ready"}
            </span>
          </div>
        </header>

        {status ? (
          <div className="retro-window mt-4 p-3 text-sm font-bold text-[#111]">
            {status}
          </div>
        ) : null}

        {!hasQuery ? (
          <div className="mt-4">
            <FeaturedStrip items={featuredWithPosters} onSelect={openDetail} />
          </div>
        ) : null}

        <ResultsWall
          results={results}
          query={query.trim()}
          onSelect={openDetail}
        />

        {!hasQuery ? (
          <section className="mt-4 grid gap-4 lg:grid-cols-[0.72fr_1.28fr]">
            <div className="retro-window overflow-hidden">
              <div className="retro-titlebar px-3 py-2 text-xs font-black uppercase tracking-[0.16em]">
                Archive notes
              </div>
              <div className="space-y-3 p-3 text-sm font-bold leading-6">
                <p>
                  <span className="bg-[#ffef28] px-1">Tip:</span> choose your
                  country first, then search. Provider filters update for the
                  selected region.
                </p>
                <p>
                  <span className="bg-[#ffef28] px-1">Listings:</span> Stream,
                  Rent, and Buy groups are pulled from TMDb. No provider is
                  invented.
                </p>
                <p>
                  <span className="bg-[#ffef28] px-1">Shelf:</span> featured
                  picks are shuffled on page load so the homepage does not feel
                  fixed.
                </p>
              </div>
            </div>
            <div className="retro-window overflow-hidden">
              <div className="retro-titlebar px-3 py-2 text-xs font-black uppercase tracking-[0.16em]">
                Today&apos;s index memo
              </div>
              <div className="grid gap-3 p-3 sm:grid-cols-3">
                <div className="border-[3px] border-[#111] bg-[#b8ff00] p-3 text-sm font-black shadow-[4px_4px_0_#111]">
                  01. Search a title.
                </div>
                <div className="border-[3px] border-[#111] bg-[#ff39bd] p-3 text-sm font-black shadow-[4px_4px_0_#111]">
                  02. Pick a region.
                </div>
                <div className="border-[3px] border-[#111] bg-[#ffef28] p-3 text-sm font-black shadow-[4px_4px_0_#111]">
                  03. Open watch options.
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <footer className="retro-window mt-5 p-3 text-[11px] font-bold leading-5">
          <p>
            © {new Date().getFullYear()} StreamMap · Ali Sh · All rights
            reserved.
          </p>
          <p className="mt-1">
            This product uses the TMDb API but is not endorsed or certified by
            TMDb. Availability varies by country and provider catalogue
            updates.
          </p>
        </footer>
      </div>

      <DetailPanel
        open={Boolean(selected)}
        summary={selected}
        detail={detail}
        loading={loadingDetail}
        error={detailError}
        onClose={() => {
          setSelected(null);
          setDetail(null);
          setDetailError(null);
        }}
      />
    </main>
  );
}
