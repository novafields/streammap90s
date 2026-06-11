"use client";

import { ExternalLink } from "lucide-react";
import type { Provider } from "@/lib/types";
import { tmdbImage } from "@/lib/images";

type Props = {
  provider: Provider;
  compact?: boolean;
  href?: string | null;
};

const ACCESS_BADGES: Record<NonNullable<Provider["accessType"]>, string> = {
  subscription: "Stream",
  free: "Free",
  ads: "Ads",
  rent: "Rent",
  buy: "Buy",
};

export function ProviderLogo({ provider, compact = false, href }: Props) {
  const logo = tmdbImage(provider.logoPath, "w185");
  const badge = provider.accessType ? ACCESS_BADGES[provider.accessType] : null;

  const content = (
    <>
      {logo ? (
        <img
          src={logo}
          alt=""
          className={`${compact ? "size-6" : "size-8"} shrink-0 border-2 border-[#111] bg-white object-cover`}
          loading="lazy"
        />
      ) : (
        <span
          className={`${compact ? "size-6" : "size-8"} shrink-0 border-2 border-[#111] bg-[#ffef28]`}
        />
      )}
      <span
        className={`${compact ? "max-w-[6.4rem]" : "max-w-[10rem]"} truncate font-black text-[#111]`}
      >
        {provider.providerName}
      </span>
      {badge && !compact ? (
        <span className="ml-auto border-2 border-[#111] bg-[#ffef28] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#111]">
          {badge}
        </span>
      ) : null}
      {href && !compact ? (
        <ExternalLink size={12} className="text-[#111]" />
      ) : null}
    </>
  );

  const className = `inline-flex max-w-full items-center gap-2 border-2 border-[#111] bg-[#fffdf2] px-2 py-1.5 text-xs shadow-[3px_3px_0_#111] transition hover:bg-[#b8ff00] ${compact ? "pr-2" : "pr-3"}`;

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        onClick={(event) => event.stopPropagation()}
      >
        {content}
      </a>
    );
  }

  return <span className={className}>{content}</span>;
}
