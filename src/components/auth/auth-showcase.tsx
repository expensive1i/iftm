"use client";

import gsap from "gsap";
import {
  BadgeCheck,
  FileText,
  MapPin,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/*
 * The right-hand panel of the log-in pages, on the soft brand panel (light
 * red, a big soft circle and the corner gear):
 * - "The money trail": a dashed trail winds down the panel through the four
 *   steps of following the money. A glowing marker travels it (GSAP),
 *   drawing a solid line behind it, and each step's small white tag pops in
 *   as the marker reaches it. It holds, clears and plays again; hovering
 *   pauses it.
 * - A row of round photos of people from the network, overlapping like
 *   the home page's flags and ending in a "+N" bubble for the rest of the
 *   8,298+ citizen trackers. They slide in one after another.
 * - A short line of text.
 * With reduced motion the finished trail is shown and the photos are simply there.
 *
 * The trail is drawn in pixels from the measured size of its box, so the
 * dashes and the tags' anchor points stay true at any panel size.
 */

// Where each step sits, as fractions of the trail box. Tags on the left
// half sit to the right of their point, and the other way round.
const STOPS: {
  x: number;
  y: number;
  label: string;
  icon: LucideIcon;
  done?: boolean;
}[] = [
  { x: 0.02, y: 0.06, label: "Budget approved", icon: FileText },
  { x: 0.98, y: 0.36, label: "Funds released", icon: Wallet },
  { x: 0.02, y: 0.65, label: "Trackers on site", icon: MapPin },
  {
    x: 0.98,
    y: 0.94,
    label: "Delivered & verified",
    icon: BadgeCheck,
    done: true,
  },
];

const PEOPLE = [
  "kano-tracker",
  "shikira-portrait",
  "lagos-tracker-resident",
  "bagega-girl",
  "delta-elder",
  "tracker-field",
];
const TRACKERS = 8298;

/** A smooth S-curve through the stops, in pixels. */
function trailPath(w: number, h: number) {
  const p = STOPS.map((s) => ({ x: s.x * w, y: s.y * h }));
  let d = `M ${p[0].x} ${p[0].y}`;
  for (let k = 1; k < p.length; k++) {
    const a = p[k - 1];
    const b = p[k];
    const dy = (b.y - a.y) * 0.75;
    d += ` C ${a.x} ${a.y + dy}, ${b.x} ${b.y - dy}, ${b.x} ${b.y}`;
  }
  return d;
}

export function AuthShowcase() {
  const boxRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const peopleRef = useRef<HTMLUListElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  // Measure the trail box
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const d = useMemo(
    () => (size.w ? trailPath(size.w, size.h) : ""),
    [size.w, size.h],
  );

  // The trail animation, rebuilt for the current size
  useEffect(() => {
    const box = boxRef.current;
    const path = pathRef.current;
    const line = lineRef.current;
    const dot = dotRef.current;
    if (!d || !box || !path || !line || !dot) return;

    const tags = Array.from(box.querySelectorAll<HTMLElement>("[data-tag]"));
    const nodes = Array.from(
      box.querySelectorAll<SVGCircleElement>("[data-node]"),
    );

    const len = path.getTotalLength();
    // Length along the trail at each stop (nearest sampled point)
    const at = STOPS.map((s) => {
      const tx = s.x * size.w;
      const ty = s.y * size.h;
      let best = 0;
      let bestD = Infinity;
      for (let i = 0; i <= 400; i++) {
        const l = (len * i) / 400;
        const pt = path.getPointAtLength(l);
        const dist = (pt.x - tx) ** 2 + (pt.y - ty) ** 2;
        if (dist < bestD) {
          bestD = dist;
          best = l;
        }
      }
      return best;
    });

    const prog = { l: 0 };
    const apply = () => {
      const pt = path.getPointAtLength(prog.l);
      dot.style.transform = `translate(${pt.x}px, ${pt.y}px)`;
      line.style.strokeDasharray = `${len}`;
      line.style.strokeDashoffset = `${len - prog.l}`;
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      prog.l = len;
      apply();
      gsap.set(dot, { autoAlpha: 1 });
      gsap.set(tags, { autoAlpha: 1, y: 0, scale: 1 });
      gsap.set(nodes, { attr: { fill: "#d3000f" } });
      return;
    }

    const pop = {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      duration: 0.5,
      ease: "back.out(1.8)",
    };
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.3 });
    tl.set(prog, { l: 0, onComplete: apply })
      .set(tags, { autoAlpha: 0, y: 10, scale: 0.9 })
      .set(nodes, { attr: { fill: "rgba(211,0,15,0)" } })
      .set(dot, { autoAlpha: 1 })
      .to(nodes[0], { attr: { fill: "#d3000f" }, duration: 0.2 }, 0.3)
      .to(tags[0], pop, "<");

    for (let k = 1; k < STOPS.length; k++) {
      tl.to(
        prog,
        { l: at[k], duration: 1.5, ease: "power1.inOut", onUpdate: apply },
        "+=0.4",
      )
        .to(nodes[k], { attr: { fill: "#d3000f" }, duration: 0.2 })
        .to(tags[k], pop, "<");
    }

    // Hold, then clear for the next run
    tl.to({}, { duration: 3 })
      .to(tags, {
        autoAlpha: 0,
        y: -8,
        duration: 0.4,
        stagger: 0.06,
        ease: "power2.in",
      })
      .to(dot, { autoAlpha: 0, duration: 0.3 }, "<")
      .to(line, { opacity: 0, duration: 0.4 }, "<")
      .set(line, { opacity: 1 });

    tlRef.current = tl;
    return () => {
      tl.kill();
      tlRef.current = null;
    };
  }, [d, size.w, size.h]);

  // The round photos slide in one after another
  useEffect(() => {
    const ul = peopleRef.current;
    if (!ul) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.from(ul.children, {
      autoAlpha: 0,
      x: -14,
      scale: 0.7,
      duration: 0.5,
      stagger: 0.09,
      ease: "back.out(1.8)",
      delay: 0.2,
    });
    return () => {
      tween.revert();
    };
  }, []);

  return (
    <div
      className="relative isolate flex h-full flex-col overflow-hidden rounded-[5px] bg-[#FDF6F6] text-foreground"
      onMouseEnter={() => tlRef.current?.pause()}
      onMouseLeave={() => tlRef.current?.resume()}
    >
      {/* Decoration: a big soft circle and the brand gear */}
      <div
        aria-hidden
        className="absolute -right-24 -bottom-24 -z-10 size-[34rem] rounded-full bg-[#F7D3D6]/30"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/corner-gear.svg"
        alt=""
        aria-hidden
        className="pointer-events-none absolute top-0 right-0 -z-10 size-56 -rotate-90 opacity-70"
      />

      {/* Trail */}
      <div ref={boxRef} className="relative mx-8 mt-10 mb-10 flex-1 xl:mx-12">
        <svg
          aria-hidden
          className="absolute inset-0 size-full overflow-visible"
          width={size.w}
          height={size.h}
        >
          <path
            ref={pathRef}
            d={d}
            fill="none"
            stroke="rgb(211 0 15 / 0.35)"
            strokeWidth={2}
            strokeDasharray="2 9"
            strokeLinecap="round"
          />
          <path
            ref={lineRef}
            d={d}
            fill="none"
            stroke="#d3000f"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeDasharray="0 100000"
          />
          {size.w > 0 &&
            STOPS.map((s) => (
              <circle
                key={s.label}
                data-node
                cx={s.x * size.w}
                cy={s.y * size.h}
                r={6}
                fill="rgba(211,0,15,0)"
                stroke="#d3000f"
                strokeWidth={2}
              />
            ))}
        </svg>

        {/* Travelling marker */}
        <div
          ref={dotRef}
          aria-hidden
          className="pointer-events-none invisible absolute top-0 left-0 z-20"
        >
          <span className="absolute -top-3 -left-3 size-6 animate-ping rounded-full bg-primary/40" />
          <span className="absolute -top-2.5 -left-2.5 grid size-5 place-items-center rounded-full bg-primary shadow-[0_0_0_4px_rgb(211_0_15/0.18)]">
            <span className="size-2 rounded-full bg-white" />
          </span>
        </div>

        {/* Step tags */}
        {STOPS.map((s, k) => {
          const Icon = s.icon;
          const right = s.x < 0.5;
          return (
            <div
              key={s.label}
              className="absolute"
              style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
            >
              <div
                className={cn(
                  "-translate-y-1/2",
                  right ? "translate-x-5" : "-translate-x-[calc(100%+1.25rem)]",
                )}
              >
                <div
                  data-tag
                  className="invisible flex items-center gap-2 rounded-[5px] bg-white py-1.5 pr-3 pl-1.5 whitespace-nowrap text-foreground shadow-[3px_4px_0_var(--foreground)]"
                >
                  <span
                    className={cn(
                      "grid size-6 place-items-center rounded-[4px] text-white",
                      s.done ? "bg-emerald-600" : "bg-primary",
                    )}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <span className="text-[0.6875rem] text-muted">{k + 1}</span>
                  <span className="text-xs font-semibold">{s.label}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* People from the network, then the line */}
      <div className="mx-8 flex flex-col-reverse gap-5 border-t border-foreground/10 pt-6 pb-8 xl:mx-12 xl:pb-9">
        <p className="max-w-xs [font-family:Cambria,Georgia,serif] text-xl/7 font-medium text-balance xl:text-[1.375rem]/8">
          Follow every naira, from the budget to your doorstep.
        </p>
        <div className="flex items-center gap-3">
          <ul ref={peopleRef} className="flex items-center -space-x-3">
            {PEOPLE.map((p) => (
              <li
                key={p}
                className="relative size-10 overflow-hidden rounded-full ring-[3px] ring-[#FDF6F6] xl:size-11"
              >
                <Image
                  src={`/images/community/${p}.jpg`}
                  alt=""
                  fill
                  sizes="2.75rem"
                  className="object-cover object-[center_25%]"
                />
              </li>
            ))}
            <li className="grid h-10 min-w-10 place-items-center rounded-full bg-primary px-3 text-[0.8125rem] font-semibold text-white ring-[3px] ring-[#FDF6F6] xl:h-11">
              +{(TRACKERS - PEOPLE.length).toLocaleString("en")}
              <span className="sr-only"> more citizen trackers</span>
            </li>
          </ul>
          <p className="text-xs/4 text-muted">
            Citizens tracking
            <br />
            public money
          </p>
        </div>
      </div>
    </div>
  );
}
