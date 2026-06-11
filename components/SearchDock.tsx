"use client";

import { CalendarRange, Search, SlidersHorizontal } from "lucide-react";
import type { FormEvent } from "react";
import type { CountryOption, MediaFilter, Provider } from "@/lib/types";

type Props = {
  query: string;
  setQuery: (value: string) => void;
  country: string;
  setCountry: (value: string) => void;
  countries: CountryOption[];
  type: MediaFilter;
  setType: (value: MediaFilter) => void;
  provider: string;
  setProvider: (value: string) => void;
  providers: Provider[];
  yearMin: string;
  setYearMin: (value: string) => void;
  yearMax: string;
  setYearMax: (value: string) => void;
  onSubmit: () => void;
  loading: boolean;
};

const TYPE_OPTIONS: Array<{ value: MediaFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "movie", label: "Movies" },
  { value: "tv", label: "TV" },
];

function cleanYear(value: string) {
  return value.replace(/[^0-9]/g, "").slice(0, 4);
}

export default function SearchDock({
  query,
  setQuery,
  country,
  setCountry,
  countries,
  type,
  setType,
  provider,
  setProvider,
  providers,
  yearMin,
  setYearMin,
  yearMax,
  setYearMax,
  onSubmit,
  loading,
}: Props) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form onSubmit={submit} className="retro-window overflow-hidden">
      <div className="retro-titlebar flex items-center justify-between px-3 py-2 text-xs font-black uppercase tracking-[0.16em]">
        <span>Search console</span>
        <span className="hidden text-[#111] sm:inline">/search/multi</span>
      </div>

      <div className="space-y-3 bg-[#d9f4ff] p-3">
        <label className="block">
          <span className="mb-1 block text-xs font-black uppercase tracking-[0.14em] text-[#111]">
            Title lookup
          </span>
          <div className="flex items-stretch gap-2">
            <span
              className="bevel-outset grid w-11 shrink-0 place-items-center bg-[#ff39bd] text-[#111]"
              aria-hidden="true"
            >
              <Search size={18} />
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. The Matrix, The Office, Windows Bay"
              aria-label="Search any movie or TV show"
              className="retro-input min-w-0 flex-1 px-3 py-3 text-base sm:text-lg"
            />
          </div>
        </label>

        <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
          <label className="block">
            <span className="mb-1 block text-xs font-black uppercase tracking-[0.14em] text-[#111]">
              Country
            </span>
            <select
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              aria-label="Country"
              className="retro-select w-full px-3 py-3"
            >
              {countries.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-black uppercase tracking-[0.14em] text-[#111]">
              Provider
            </span>
            <div className="relative">
              <SlidersHorizontal
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#111]"
                size={16}
              />
              <select
                value={provider}
                onChange={(event) => setProvider(event.target.value)}
                aria-label="Provider filter"
                className="retro-select w-full py-3 pl-9 pr-3"
              >
                <option value="">All providers in region</option>
                {providers.map((item) => (
                  <option key={item.providerId} value={item.providerId}>
                    {item.providerName}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <button
            disabled={loading}
            className="retro-button mt-0 px-6 py-3 text-lg md:mt-6"
            type="submit"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        <div className="flex flex-col gap-3 border-t-[3px] border-[#111] pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Media type"
          >
            {TYPE_OPTIONS.map((option) => {
              const active = type === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setType(option.value)}
                  aria-pressed={active}
                  className={`bevel-outset px-4 py-2 text-sm font-bold ${
                    active
                      ? "bg-[#ffef28] text-[#111]"
                      : "bg-[#fffdf2] text-[#111] hover:bg-[#b8ff00]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-sm text-[#111]">
            <CalendarRange size={16} className="text-[#111]" />
            <input
              value={yearMin}
              onChange={(event) => setYearMin(cleanYear(event.target.value))}
              placeholder="1999"
              inputMode="numeric"
              aria-label="Year from"
              className="retro-input w-20 px-2 py-2 text-sm"
            />
            <span>to</span>
            <input
              value={yearMax}
              onChange={(event) => setYearMax(cleanYear(event.target.value))}
              placeholder="2026"
              inputMode="numeric"
              aria-label="Year to"
              className="retro-input w-20 px-2 py-2 text-sm"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
