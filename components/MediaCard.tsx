"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import type { MediaSummary } from "@/lib/types";
import { tmdbImage } from "@/lib/images";
import { ProviderLogo } from "./ProviderLogo";

type Props = {
  item: MediaSummary;
  onSelect: (item: MediaSummary) => void;
  index?: number;
  dense?: boolean;
};

export default function MediaCard({
  item,
  onSelect,
  index = 0,
  dense = false,
}: Props) {
  const poster = tmdbImage(item.posterPath, "w342");

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.025, 0.18) }}
      onClick={() => onSelect(item)}
      className="retro-card group block w-full overflow-hidden text-left outline-none transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#ff39bd]"
    >
      <div
        className={`grid ${dense ? "grid-cols-[5.25rem_1fr]" : "grid-cols-[6rem_1fr] sm:grid-cols-[7.2rem_1fr]"} gap-3 bg-[#fffdf2] p-3`}
      >
        <div className="poster-frame overflow-hidden bg-[#111]">
          {poster ? (
            <img
              src={poster}
              alt=""
              className="aspect-[2/3] w-full object-cover transition duration-300 group-hover:scale-[1.04]"
              loading="lazy"
            />
          ) : (
            <div className="grid aspect-[2/3] w-full place-items-center bg-[#ffef28] text-center text-[10px] font-black uppercase text-[#111]">
              No poster
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-[0.1em]">
            <span className="pixel-badge px-2 py-1">
              {item.mediaType === "movie" ? "Movie" : "TV"}
            </span>
            <span className="border-[2px] border-[#111] bg-[#ff39bd] px-2 py-1 text-[#111]">
              {item.year}
            </span>
            <span className="flex items-center gap-1 border-[2px] border-[#111] bg-[#ffef28] px-2 py-1 text-[#111]">
              <Star size={11} className="fill-[#ffef28] text-[#111]" />{" "}
              {item.voteAverage ? item.voteAverage.toFixed(1) : "NR"}
            </span>
          </div>

          <h3 className="line-clamp-2 text-base font-black leading-tight text-[#111] sm:text-lg">
            {item.title}
          </h3>
          <p className="mt-2 line-clamp-3 text-xs font-bold leading-5 text-[#333] sm:text-sm">
            {item.overview}
          </p>

          {item.providersInRegion && item.providersInRegion.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.providersInRegion
                .slice(0, dense ? 2 : 4)
                .map((provider) => (
                  <ProviderLogo
                    key={`${provider.providerId}-${provider.accessType}`}
                    provider={provider}
                    compact
                  />
                ))}
            </div>
          ) : (
            <p className="mt-3 text-[10px] font-black uppercase tracking-[0.14em] text-[#555]">
              No provider preview
            </p>
          )}
        </div>
      </div>
    </motion.button>
  );
}
