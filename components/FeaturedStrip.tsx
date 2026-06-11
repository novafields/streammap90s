"use client";

import { Star } from "lucide-react";
import type { MediaSummary } from "@/lib/types";
import { tmdbImage } from "@/lib/images";

type Props = {
  items: MediaSummary[];
  onSelect: (item: MediaSummary) => void;
  compact?: boolean;
};

export default function FeaturedStrip({
  items,
  onSelect,
  compact = false,
}: Props) {
  if (!items.length) {
    return (
      <div className="bg-[#fffdf2] p-3 text-sm font-bold text-[#111]">
        Featured titles will appear after TMDb responds.
      </div>
    );
  }

  const content = (
    <div
      className={`scrollbar-none flex snap-x snap-mandatory gap-4 overflow-x-auto ${compact ? "p-3" : "pb-3"}`}
    >
      {items.slice(0, compact ? 10 : 12).map((item, index) => {
        const poster = tmdbImage(item.posterPath, "w342");
        const tilt =
          index % 3 === 0 ? "-rotate-1" : index % 3 === 1 ? "rotate-1" : "";
        return (
          <button
            key={`${item.mediaType}-${item.id}-${index}`}
            onClick={() => onSelect(item)}
            className={`retro-card group min-w-[9.5rem] max-w-[9.5rem] shrink-0 snap-start overflow-hidden text-left outline-none transition hover:-translate-y-1 hover:rotate-0 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#ff39bd] sm:min-w-[10.5rem] sm:max-w-[10.5rem] ${tilt}`}
          >
            <div className="poster-frame m-2 overflow-hidden">
              {poster ? (
                <img
                  src={poster}
                  alt=""
                  className="aspect-[2/3] w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                  loading="lazy"
                />
              ) : (
                <div className="grid aspect-[2/3] w-full place-items-center bg-[#ffef28] text-[10px] font-black uppercase text-[#111]">
                  No poster
                </div>
              )}
            </div>
            <div className="border-t-[3px] border-[#111] bg-[#fffdf2] p-2">
              <p className="line-clamp-2 min-h-[2.5rem] text-xs font-black leading-5 text-[#111]">
                {item.title}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-[0.1em] text-[#111]">
                <span className="bg-[#b8ff00] px-1">
                  {item.mediaType === "movie" ? "Movie" : "TV"}
                </span>
                <span className="bg-[#ff39bd] px-1">{item.year}</span>
              </div>
              <div className="mt-2 flex items-center gap-1 text-xs font-black text-[#111]">
                <Star size={11} className="fill-[#ffef28] text-[#111]" />{" "}
                {item.voteAverage ? item.voteAverage.toFixed(1) : "NR"}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );

  if (compact) return content;

  return (
    <section className="retro-window overflow-hidden">
      <div className="retro-titlebar flex items-center justify-between px-3 py-2 text-xs font-black uppercase tracking-[0.16em]">
        <span>Random shelf</span>
        <span>{items.length} picks · Swipe</span>
      </div>
      <div className="bg-[#22a7ff] p-3">{content}</div>
    </section>
  );
}
