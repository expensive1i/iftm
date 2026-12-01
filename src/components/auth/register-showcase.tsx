"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { useRegisterStep } from "@/components/auth/register-step";
import { cn } from "@/lib/utils";

/*
 * The right-hand panel of the sign-up page: on the soft brand panel (light
 * red, a big soft circle and the corner gear), one portrait from the
 * network sliced into rounded vertical strips of different lengths and
 * widths (widest through the face, thinning towards the edges), the last
 * few leaning, like lines hanging across the panel. The strips line up so
 * together they still read as one face. Two solid red strips run through
 * like lines of money, and two dark hairlines add rhythm.
 *
 * The strips grow down into place one after another; then every few
 * seconds the next face slides through them like a shutter (alternately
 * down and up, sweeping left to right), and a small tag pinned under the
 * first red strip says where the face is from. Otherwise nothing moves.
 * Under it all, a line for the step the form is on. With reduced motion
 * the face stays the same.
 */
// Close, clear portraits, each with where its face sits so the strips
// keep the face in the middle.
const FACES = [
  {
    photo: "shikira-portrait",
    focus: "object-[50%_22%]",
    place: "Shikira, Niger",
  },
  { photo: "kano-tracker", focus: "object-[60%_28%]", place: "Kano" },
  { photo: "bagega-girl", focus: "object-[50%_38%]", place: "Bagega, Zamfara" },
  { photo: "bauchi-zaki-student", focus: "object-[60%_40%]", place: "Bauchi" },
];

// The strips, left to right: kind (a photo slice, a solid red line of
// money, or a hairline), width (relative), top and bottom (fractions of the
// area) and lean in degrees. Following the sketch: upright on the left,
// leaning towards the right; widest through the middle so the face reads,
// thinning out towards the edges.
type Strip = {
  kind: "photo" | "red" | "line";
  w: number;
  t: number;
  b: number;
  r: number;
};
const STRIPS: Strip[] = [
  { kind: "photo", w: 0.7, t: 0.04, b: 0.84, r: 0 },
  { kind: "photo", w: 1, t: 0.08, b: 0.74, r: 0 },
  { kind: "red", w: 0.4, t: 0.14, b: 0.68, r: 0.5 },
  { kind: "photo", w: 1.1, t: 0.05, b: 0.62, r: 0 },
  { kind: "line", w: 0.12, t: 0, b: 0.9, r: 0 },
  { kind: "photo", w: 1.4, t: 0.03, b: 0.96, r: -1 },
  { kind: "photo", w: 1.7, t: 0.12, b: 0.9, r: 1 },
  { kind: "photo", w: 1.8, t: 0.02, b: 0.82, r: -0.5 },
  { kind: "photo", w: 1.5, t: 0.07, b: 0.94, r: -1 },
  { kind: "photo", w: 1.1, t: 0.15, b: 0.99, r: -3 },
  { kind: "line", w: 0.12, t: 0.1, b: 1, r: -4 },
  { kind: "photo", w: 0.9, t: 0.18, b: 0.98, r: -5 },
  { kind: "red", w: 0.4, t: 0.22, b: 0.84, r: -6 },
  { kind: "photo", w: 0.8, t: 0.13, b: 0.95, r: -6 },
  { kind: "photo", w: 0.55, t: 0.2, b: 0.86, r: -3 },
];
const GAP = 7;
const WEIGHT = STRIPS.reduce((n, s) => n + s.w, 0);
// The strip the place tag hangs from (the first red one)
const TAG = STRIPS.findIndex((s) => s.kind === "red");
const shutter = "cubic-bezier(0.76,0,0.24,1)";
const dir = (i: number) => (i % 2 ? "up" : "down");
const EVERY = 5500;

const LINES = [
  "Join the people following the money.",
  "Put your face to the work.",
  "Start where you live.",
  "Keep your account safe.",
];

export function RegisterShowcase() {
  const step = useRegisterStep();
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [face, setFace] = useState(0);

  // Measure the area so each strip can show its own slice of the photo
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

  // The next face every few seconds
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(
      () => setFace((f) => (f + 1) % FACES.length),
      EVERY,
    );
    return () => window.clearInterval(t);
  }, []);

  // Width of one unit, and each strip's left edge
  const unit = size.w ? (size.w - GAP * (STRIPS.length - 1)) / WEIGHT : 0;
  const lefts = STRIPS.map((_, i) =>
    STRIPS.slice(0, i).reduce((x, s) => x + s.w * unit + GAP, 0),
  );
  const prev = (face - 1 + FACES.length) % FACES.length;

  return (
    <div className="relative isolate flex h-full flex-col overflow-hidden rounded-[5px] bg-[#FDF6F6]">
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

      {/* Sliced portrait */}
      <div
        ref={boxRef}
        aria-hidden
        className="relative mx-10 mt-12 min-h-0 flex-1 xl:mx-12"
      >
        {unit > 0 &&
          STRIPS.map((s, i) => {
            const x = lefts[i];
            const top = s.t * size.h;
            // The photo, placed so this strip shows its own slice
            const slice = (k: number, anim?: string) => (
              <div
                key={`${k}-${anim ?? "base"}`}
                className="absolute"
                style={{
                  left: -x,
                  top: -top,
                  width: size.w,
                  height: size.h,
                  animation: anim,
                }}
              >
                <Image
                  src={`/images/community/${FACES[k].photo}.jpg`}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 34vw, 0px"
                  priority={k === 0}
                  loading={k === 0 ? undefined : "eager"}
                  className={`object-cover ${FACES[k].focus}`}
                />
              </div>
            );
            return (
              <div
                key={i}
                className="absolute"
                style={{
                  left: x,
                  top,
                  width: s.w * unit,
                  height: (s.b - s.t) * size.h,
                  transform: `rotate(${s.r}deg)`,
                  transformOrigin: "top center",
                }}
              >
                <div
                  className={cn(
                    "ftm-strip-in relative size-full overflow-hidden",
                    s.kind === "line"
                      ? "bg-foreground"
                      : "rounded-full shadow-[0_22px_34px_-22px_rgb(110_0_8/0.55)]",
                    s.kind === "red" && "bg-primary",
                    s.kind === "photo" && "bg-[#F7D3D6]",
                  )}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  {s.kind === "photo" &&
                    (face === 0
                      ? slice(0)
                      : // Shutter: the old face slides out, the new one
                        // follows it in, alternately downwards and upwards,
                        // sweeping left to right
                        [
                          slice(
                            prev,
                            `ftm-shutter-out-${dir(i)} 0.9s ${shutter} ${i * 40}ms both`,
                          ),
                          slice(
                            face,
                            `ftm-shutter-in-${dir(i)} 0.9s ${shutter} ${i * 40}ms both`,
                          ),
                        ])}
                  {/* A soft sheen and a fine inner edge, so each strip reads crisp */}
                  {s.kind !== "line" && (
                    <div className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(to_bottom,rgb(255_255_255/0.18),transparent_30%,transparent_75%,rgb(0_0_0/0.18))] ring-1 ring-white/25 ring-inset" />
                  )}
                </div>
              </div>
            );
          })}

        {/* Every face loaded up front (hidden), so a change never shows an
            empty strip while the next photo downloads */}
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-0">
          {FACES.map((f) => (
            <Image
              key={f.photo}
              src={`/images/community/${f.photo}.jpg`}
              alt=""
              fill
              sizes="(min-width: 1024px) 34vw, 0px"
              loading="eager"
            />
          ))}
        </div>

        {/* Where this face is from, pinned under the first red strip */}
        {unit > 0 && (
          <span
            key={face}
            className={cn(
              "absolute z-10 inline-flex items-center gap-2 rounded-[5px] bg-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-foreground shadow-[3px_4px_0_var(--foreground)]",
              face !== 0 && "ftm-rise",
            )}
            style={{
              left: lefts[TAG],
              top: STRIPS[TAG].b * size.h + 12,
              animationDelay: "0.45s",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/flags/ng.svg"
              alt=""
              className="size-4 rounded-full object-cover ring-1 ring-black/10"
            />
            {FACES[face].place}
          </span>
        )}
      </div>

      {/* Line for the step */}
      <div className="px-10 pt-8 pb-10 xl:px-12">
        <p
          key={step}
          className="ftm-rise max-w-[16rem] [font-family:Cambria,Georgia,serif] text-2xl/8 font-medium text-foreground"
        >
          {LINES[step]}
        </p>
      </div>
    </div>
  );
}
