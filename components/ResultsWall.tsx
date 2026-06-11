"use client";

import type { MediaSummary } from "@/lib/types";
import MediaCard from "./MediaCard";

type Props = {
  results: MediaSummary[];
  query: string;
  onSelect: (item: MediaSummary) => void;
};

export default function ResultsWall({ results, query, onSelect }: Props) {
  if (!query) return null;

  if (results.length === 0) {
    return (
      <section className="retro-window mt-4 overflow-hidden">
        <div className="retro-titlebar px-3 py-2 text-xs font-black uppercase tracking-[0.16em]">
          Search results
        </div>
        <div className="bg-[#fffdf2] p-4 text-[#111]">
          <p className="text-base font-black">
            No titles matched your current filters.
          </p>
          <p className="mt-2 text-sm font-bold">
            Try All, clear the provider filter, or widen the year range.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="retro-window mt-4 overflow-hidden">
      <div className="retro-titlebar flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs font-black uppercase tracking-[0.16em]">
        <span>Search results</span>
        <span>
          {results.length} found for “{query}”
        </span>
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="catalog-table w-full text-sm">
          <thead>
            <tr>
              <th className="w-24 px-3 py-2">Cover</th>
              <th className="px-3 py-2">Title</th>
              <th className="w-24 px-3 py-2">Type</th>
              <th className="w-24 px-3 py-2">Year</th>
              <th className="w-24 px-3 py-2">Rating</th>
              <th className="w-56 px-3 py-2">Region preview</th>
            </tr>
          </thead>
          <tbody className="bg-[#fffdf2]">
            {results.map((item) => (
              <tr
                key={`${item.mediaType}-${item.id}`}
                className="group cursor-pointer transition hover:bg-[#b8ff00]"
                onClick={() => onSelect(item)}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ")
                    onSelect(item);
                }}
              >
                <td className="px-3 py-3">
                  <div className="poster-frame w-16 overflow-hidden">
                    {item.posterPath ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w185${item.posterPath}`}
                        alt=""
                        className="aspect-[2/3] w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="aspect-[2/3] bg-[#ffef28]" />
                    )}
                  </div>
                </td>
                <td className="px-3 py-3 align-top">
                  <p className="font-black text-[#111] group-hover:underline">
                    {item.title}
                  </p>
                  <p className="mt-1 line-clamp-2 max-w-xl text-xs font-bold leading-5 text-[#333]">
                    {item.overview}
                  </p>
                </td>
                <td className="px-3 py-3 align-top">
                  <span className="pixel-badge px-2 py-1 text-[10px] uppercase">
                    {item.mediaType === "movie" ? "Movie" : "TV"}
                  </span>
                </td>
                <td className="px-3 py-3 align-top font-bold text-[#111]">
                  {item.year}
                </td>
                <td className="px-3 py-3 align-top font-black text-[#111]">
                  {item.voteAverage ? item.voteAverage.toFixed(1) : "NR"}
                </td>
                <td className="px-3 py-3 align-top text-xs font-bold text-[#111]">
                  {item.providersInRegion &&
                  item.providersInRegion.length > 0 ? (
                    <span>
                      {item.providersInRegion
                        .slice(0, 3)
                        .map((p) => p.providerName)
                        .join(", ")}
                    </span>
                  ) : (
                    <span className="text-[#555]">No preview</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 bg-[#22a7ff] p-3 md:hidden">
        {results.map((item, index) => (
          <MediaCard
            key={`${item.mediaType}-${item.id}`}
            item={item}
            onSelect={onSelect}
            index={index}
            dense
          />
        ))}
      </div>

      <div className="status-bar px-3 py-2 text-[11px] font-bold">
        Click any row or card to inspect provider listings.
      </div>
    </section>
  );
}
