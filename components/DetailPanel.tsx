"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock3,
  ExternalLink,
  Layers,
  Play,
  ShoppingBag,
  Star,
  Ticket,
  Tv,
  X,
} from "lucide-react";
import type { MediaDetail, MediaSummary, Provider } from "@/lib/types";
import { tmdbImage } from "@/lib/images";
import { ProviderLogo } from "./ProviderLogo";

type Props = {
  open: boolean;
  loading: boolean;
  summary: MediaSummary | null;
  detail: MediaDetail | null;
  error?: string | null;
  onClose: () => void;
};

const GROUP_ICONS = {
  Stream: Play,
  Rent: Ticket,
  Buy: ShoppingBag,
} as const;

function ProviderGroup({
  title,
  providers,
  link,
}: {
  title: keyof typeof GROUP_ICONS;
  providers: Provider[];
  link?: string | null;
}) {
  const Icon = GROUP_ICONS[title];

  return (
    <div className="retro-card overflow-hidden">
      <div className="retro-titlebar flex items-center justify-between px-3 py-2 text-xs font-black uppercase tracking-[0.15em]">
        <span className="flex items-center gap-2">
          <Icon size={14} /> {title}
        </span>
        <span>{providers.length}</span>
      </div>
      <div className="min-h-24 bg-[#fffdf2] p-3">
        {providers.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {providers.map((provider) => (
              <ProviderLogo
                key={`${title}-${provider.providerId}-${provider.accessType}`}
                provider={provider}
                href={link}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#333]">
            No {title.toLowerCase()} providers found.
          </p>
        )}
      </div>
    </div>
  );
}

export default function DetailPanel({
  open,
  loading,
  summary,
  detail,
  error,
  onClose,
}: Props) {
  const source = detail || summary;
  const backdrop = tmdbImage(
    detail?.backdropPath || summary?.backdropPath,
    "w780",
  );
  const poster = tmdbImage(detail?.posterPath || summary?.posterPath, "w500");
  const noProviders = detail
    ? detail.availability.stream.length +
        detail.availability.rent.length +
        detail.availability.buy.length ===
      0
    : false;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && source ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-2 backdrop-blur-sm md:items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.article
            role="dialog"
            aria-modal="true"
            aria-label={source.title}
            className="retro-window relative max-h-[94vh] w-full max-w-6xl overflow-hidden"
            initial={{ y: 24, scale: 0.99 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 20, scale: 0.99 }}
            transition={{ duration: 0.2 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="retro-titlebar flex items-center justify-between gap-2 px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-black uppercase tracking-[0.16em]">
                  Title inspection
                </p>
                <p className="truncate text-xs text-[#111]">{source.title}</p>
              </div>
              <button
                onClick={onClose}
                className="bevel-outset grid size-9 shrink-0 place-items-center bg-[#ff39bd] text-[#111] hover:bg-[#b8ff00]"
                aria-label="Close detail panel"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative max-h-[88vh] overflow-y-auto bg-[#fffdf2]">
              {backdrop ? (
                <img
                  src={backdrop}
                  alt=""
                  className="absolute inset-x-0 top-0 h-52 w-full object-cover opacity-25"
                />
              ) : null}
              <div className="relative bg-gradient-to-b from-[#fffdf2]/88 via-[#fffdf2]/96 to-[#fffdf2] p-3 sm:p-5">
                <div className="grid gap-5 lg:grid-cols-[15rem_1fr]">
                  <div className="mx-auto w-44 lg:w-full">
                    <div className="poster-frame overflow-hidden">
                      {poster ? (
                        <img
                          src={poster}
                          alt=""
                          className="aspect-[2/3] w-full object-cover"
                        />
                      ) : (
                        <div className="aspect-[2/3] w-full bg-[#ffef28]" />
                      )}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em]">
                      <span className="pixel-badge px-2 py-1">
                        {source.mediaType === "movie" ? "Movie" : "TV"}
                      </span>
                      <span className="border-2 border-[#111] bg-[#ffef28] px-2 py-1 text-[#111]">
                        {source.year}
                      </span>
                      <span className="flex items-center gap-1 border-2 border-[#111] bg-[#ffef28] px-2 py-1 text-[#111]">
                        <Star
                          size={12}
                          className="fill-[#ffef28] text-[#111]"
                        />{" "}
                        {source.voteAverage
                          ? source.voteAverage.toFixed(1)
                          : "NR"}
                      </span>
                    </div>

                    <h2 className="text-3xl font-black leading-tight text-[#111] sm:text-5xl">
                      {source.title}
                    </h2>
                    {detail?.tagline ? (
                      <p className="mt-2 text-sm italic text-[#111] sm:text-base">
                        {detail.tagline}
                      </p>
                    ) : null}

                    <div className="mt-4 grid gap-2 text-sm text-[#333] sm:grid-cols-2 lg:grid-cols-4">
                      {detail?.runtime ? (
                        <span className="border-2 border-[#111] bg-[#d9f4ff] px-3 py-2">
                          <Clock3
                            size={15}
                            className="mr-1 inline text-[#111]"
                          />{" "}
                          {detail.runtime} min
                        </span>
                      ) : null}
                      {detail?.seasons ? (
                        <span className="border-2 border-[#111] bg-[#d9f4ff] px-3 py-2">
                          <Tv size={15} className="mr-1 inline text-[#111]" />{" "}
                          {detail.seasons} season
                          {detail.seasons === 1 ? "" : "s"}
                        </span>
                      ) : null}
                      {detail?.genres.length ? (
                        <span className="border-2 border-[#111] bg-[#d9f4ff] px-3 py-2 sm:col-span-2">
                          <Layers
                            size={15}
                            className="mr-1 inline text-[#111]"
                          />{" "}
                          {detail.genres.slice(0, 4).join(", ")}
                        </span>
                      ) : null}
                    </div>

                    <div className="retro-card mt-4 p-3">
                      <p className="text-sm leading-6 text-[#111] sm:text-base">
                        {source.overview}
                      </p>
                    </div>

                    {detail &&
                    (detail.externalIds.imdbId ||
                      detail.externalIds.tvdbId ||
                      detail.externalIds.wikidataId) ? (
                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#333]">
                        {detail.externalIds.imdbId ? (
                          <span className="border-2 border-[#111] bg-[#d9f4ff] px-2 py-1">
                            IMDb {detail.externalIds.imdbId}
                          </span>
                        ) : null}
                        {detail.externalIds.tvdbId ? (
                          <span className="border-2 border-[#111] bg-[#d9f4ff] px-2 py-1">
                            TVDB {detail.externalIds.tvdbId}
                          </span>
                        ) : null}
                        {detail.externalIds.wikidataId ? (
                          <span className="border-2 border-[#111] bg-[#d9f4ff] px-2 py-1">
                            Wikidata {detail.externalIds.wikidataId}
                          </span>
                        ) : null}
                      </div>
                    ) : null}

                    {loading ? (
                      <div className="retro-card mt-4 p-3 text-sm text-[#111]">
                        Loading provider data from TMDb...
                      </div>
                    ) : null}
                    {error ? (
                      <div className="mt-4 border-[3px] border-[#111] bg-[#ff39bd] p-3 text-sm text-[#111]">
                        {error}
                      </div>
                    ) : null}
                  </div>
                </div>

                {detail && !loading ? (
                  <div className="mt-5 grid gap-3 lg:grid-cols-3">
                    {noProviders ? (
                      <div className="retro-card p-4 text-[#111] lg:col-span-3">
                        No verified providers found in this region.
                      </div>
                    ) : (
                      <>
                        <ProviderGroup
                          title="Stream"
                          providers={detail.availability.stream}
                          link={detail.availability.link}
                        />
                        <ProviderGroup
                          title="Rent"
                          providers={detail.availability.rent}
                          link={detail.availability.link}
                        />
                        <ProviderGroup
                          title="Buy"
                          providers={detail.availability.buy}
                          link={detail.availability.link}
                        />
                      </>
                    )}

                    <div className="status-bar flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[11px] lg:col-span-3">
                      <span>
                        Last checked:{" "}
                        {new Date(
                          detail.availability.lastChecked,
                        ).toLocaleString()}{" "}
                        for {detail.availability.region}
                      </span>
                      {detail.availability.link ? (
                        <a
                          href={detail.availability.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#111] underline hover:text-[#ff39bd]"
                        >
                          View TMDb watch options <ExternalLink size={13} />
                        </a>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
