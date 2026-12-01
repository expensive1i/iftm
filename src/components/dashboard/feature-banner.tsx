import Link from "next/link";

import { ChevronRightIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/*
 * A feature banner: a deep navy card with a bold title, a short
 * description and a white "Explore" button, and a dot-matrix country map
 * cropped into the bottom-right corner, its regions in different colours,
 * with a pulsing "live" dot.
 * Reusable anywhere: pass the words, the link, an outline from
 * src/lib/dashboard/outlines.ts and the coloured regions.
 */
type Outline = { viewBox: string; d: string };

/** A coloured region, as a polygon in the outline's own coordinates. */
export type BannerRegion = { points: string; color: string };

export function FeatureBanner({
  href,
  title,
  description,
  cta = "Explore",
  outline,
  regions,
  live,
  className,
}: {
  href: string;
  title: string;
  description: string;
  cta?: string;
  outline: Outline;
  regions: BannerRegion[];
  /** A pulsing "live" marker, as [x, y] in the outline's coordinates. */
  live?: [number, number];
  className?: string;
}) {
  // Stable, unique ids for this banner's SVG pattern, mask and clip.
  const id = `fb-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <Link
      href={href}
      className={cn(
        "group relative isolate block overflow-hidden rounded-[14px] bg-[#040B2C] px-5 py-4 text-white",
        className,
      )}
    >
      {/* A soft glow behind the map, and a fade from the left so the
          words always sit on clean navy. */}
      <span
        aria-hidden
        className="absolute -right-16 -bottom-24 -z-30 size-72 rounded-full bg-[radial-gradient(closest-side,rgb(75_95_209/0.45),transparent)]"
      />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,#040B2C_34%,rgb(4_11_44/0.5)_50%,transparent_64%)]"
      />

      {/* The country in dots: coloured regions, clipped to the outline and
          seen through a fine dot grid. */}
      <svg
        viewBox={outline.viewBox}
        aria-hidden
        className="absolute -right-[3%] -bottom-[18%] -z-20 w-[54%] origin-bottom-right transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      >
        <defs>
          <pattern
            id={`${id}-dots`}
            width="3.1"
            height="3.1"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1.55" cy="1.55" r="1.1" fill="#fff" />
          </pattern>
          <mask id={`${id}-mask`}>
            <rect
              x="-1000"
              y="-1000"
              width="3000"
              height="3000"
              fill={`url(#${id}-dots)`}
            />
          </mask>
          <filter
            id={`${id}-blend`}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <clipPath id={`${id}-clip`}>
            <path d={outline.d} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}-clip)`} mask={`url(#${id}-mask)`}>
          {/* Blurred so neighbouring regions blend through the dots
              instead of meeting in hard straight lines. */}
          <g filter={`url(#${id}-blend)`}>
            {regions.map((r, k) => (
              <polygon key={k} points={r.points} fill={r.color} />
            ))}
          </g>
        </g>
        {live && (
          <g>
            <circle cx={live[0]} cy={live[1]} r="3" fill="#FF4D57">
              <animate
                attributeName="r"
                values="3;9;3"
                dur="2.4s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.55;0;0.55"
                dur="2.4s"
                repeatCount="indefinite"
              />
            </circle>
            <circle
              cx={live[0]}
              cy={live[1]}
              r="2.4"
              fill="#FF4D57"
              stroke="#040B2C"
              strokeWidth="0.9"
            />
          </g>
        )}
      </svg>

      <div>
        <p className="font-display text-lg leading-snug font-bold">{title}</p>
        <p className="mt-1 max-w-[72%] truncate text-sm text-white/60">
          {description}
        </p>
      </div>
      <span className="mt-3 inline-flex h-8 items-center gap-1 rounded-[6px] bg-[#fff] px-3.5 text-sm font-semibold text-[#040B2C]">
        {cta}
        <ChevronRightIcon className="-mr-1 size-4" />
      </span>
    </Link>
  );
}
