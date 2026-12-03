"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";

import { Area, Choice, Input, Switch } from "@/components/dashboard/form-bits";
import {
  CampaignsIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  EyeOffIcon,
  FlagIcon,
  HeartIcon,
  NearMeIcon,
  PhotoIcon,
  SmartReportIcon,
  TrashIcon,
  type IconComponent,
} from "@/components/icons";
import {
  CATEGORIES,
  STATES,
  campaigns,
  type Campaign,
} from "@/lib/dashboard/campaigns";
import { cn } from "@/lib/utils";

/*
 * Smart report: tell us what you saw at a public project in four short
 * steps (what · where · evidence · review), and the last step turns it
 * into a clear report: a title written for you, the key facts, and the
 * campaigns already tracking that kind of project in that state, so it
 * lands where people are watching. Used signed in (dashboard) and on the
 * public site, where you can send it without an account.
 *
 * Uses the dashboard's colour tokens; the public page loads them too.
 */

type Kind = {
  key: string;
  label: string;
  hint: string;
  icon: IconComponent;
  /** How the summary title starts, e.g. "Abandoned". */
  word: string;
};

const KINDS: Kind[] = [
  {
    key: "abandoned",
    label: "Abandoned project",
    hint: "Work started, then stopped",
    icon: FlagIcon,
    word: "Abandoned",
  },
  {
    key: "poor",
    label: "Poor-quality work",
    hint: "Cracks, leaks, cheap materials",
    icon: TrashIcon,
    word: "Poor-quality",
  },
  {
    key: "missing",
    label: "Project not found",
    hint: "Budgeted, but nothing on site",
    icon: EyeOffIcon,
    word: "Missing",
  },
  {
    key: "misuse",
    label: "Money misused",
    hint: "Inflated costs, ghost workers",
    icon: CampaignsIcon,
    word: "Suspected misuse on",
  },
  {
    key: "done",
    label: "Done well",
    hint: "Finished and working",
    icon: HeartIcon,
    word: "Completed",
  },
];

const PROJECT_WORDS: Record<string, string> = {
  Politics: "public",
  "Water, Sanitation & Hygiene": "water",
  Education: "school",
  "Health Care": "health centre",
  "Road Construction": "road",
  Petition: "community",
};

const STEPS = ["What you saw", "Where", "Evidence", "Review"] as const;

type Values = {
  kind: string;
  category: string;
  state: string;
  lga: string;
  place: string;
  seen: string;
  story: string;
  anonymous: boolean;
  linked: string[];
};

const EMPTY: Values = {
  kind: "",
  category: "",
  state: "",
  lga: "",
  place: "",
  seen: "",
  story: "",
  anonymous: false,
  linked: [],
};

export function SmartReport({
  mode = "dashboard",
}: {
  /** "public": can send without an account, then invites you to join. */
  mode?: "dashboard" | "public";
}) {
  const [step, setStep] = useState(0);
  const [v, setV] = useState<Values>({
    ...EMPTY,
    anonymous: mode === "public",
  });
  const [photos, setPhotos] = useState<{ id: string; url: string }[]>([]);
  const [coords, setCoords] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>(
    {},
  );
  const [sent, setSent] = useState<string | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const put = <K extends keyof Values>(k: K, x: Values[K]) => {
    setV((s) => ({ ...s, [k]: x }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const kind = KINDS.find((k) => k.key === v.kind);

  // The report as it will read: a title written from the answers.
  const title = useMemo(() => {
    const what = PROJECT_WORDS[v.category] ?? "public";
    const where = [v.place.trim() || v.lga.trim(), v.state]
      .filter(Boolean)
      .join(", ");
    return `${kind?.word ?? "Report on"} ${what} project${where ? ` in ${where}` : ""}`;
  }, [kind, v.category, v.place, v.lga, v.state]);

  // Campaigns already tracking this kind of project here (state first).
  const matches = useMemo<Campaign[]>(() => {
    if (!v.state && !v.category) return [];
    const score = (c: Campaign) =>
      (c.state === v.state ? 2 : 0) + (c.category === v.category ? 1 : 0);
    return campaigns
      .filter((c) => score(c) > 0)
      .sort((a, b) => score(b) - score(a))
      .slice(0, 3);
  }, [v.state, v.category]);

  const check = (k: number) => {
    const e: Partial<Record<keyof Values, string>> = {};
    if (k === 0) {
      if (!v.kind) e.kind = "Choose what you saw.";
      if (!v.category) e.category = "Choose the kind of project.";
    }
    if (k === 1) {
      if (!v.state) e.state = "Choose the state.";
      if (!v.lga.trim()) e.lga = "Add the LGA.";
    }
    if (k === 2 && v.story.trim().length < 20)
      e.story = "Tell us a little more (at least 20 characters).";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const go = (to: number) => {
    if (to > step && !check(step)) return;
    setStep(to);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const locate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setCoords(
          `${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)}`,
        );
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .map((f) => ({
        id: `${f.name}-${f.size}-${f.lastModified}`,
        url: URL.createObjectURL(f),
      }));
    setPhotos((ps) => [...ps, ...next].slice(0, 6));
  };

  const send = () => {
    // A short reference people can quote when they follow it up.
    const ref = reference(`${title}|${v.story}|${v.seen}|${photos.length}`);
    setSent(ref);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const reset = () => {
    photos.forEach((p) => URL.revokeObjectURL(p.url));
    setPhotos([]);
    setV({ ...EMPTY, anonymous: mode === "public" });
    setCoords(null);
    setStep(0);
    setSent(null);
  };

  if (sent) {
    return (
      <div
        ref={top}
        className="rounded-[7px] bg-(--card) px-6 py-12 text-center"
      >
        <CheckCircleIcon active className="mx-auto size-12 text-primary" />
        <h2 className="mt-4 text-lg font-semibold text-foreground">
          Report sent
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
          “{title}” is with the Follow The Money team. Your reference is{" "}
          <span className="font-semibold text-foreground">{sent}</span>.
          {v.linked.length > 0 &&
            ` It's linked to ${v.linked.length} campaign${v.linked.length > 1 ? "s" : ""}.`}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          {mode === "public" ? (
            <>
              <Link
                href="/register"
                className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-[0.8125rem] font-semibold text-white hover:bg-primary-hover"
              >
                Create an account to follow it
              </Link>
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-10 items-center justify-center rounded-full px-5 text-[0.8125rem] font-semibold text-foreground/70 hover:bg-(--hover)"
              >
                Send another report
              </button>
            </>
          ) : (
            <>
              <Link
                href="/profile/reports"
                className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-[0.8125rem] font-semibold text-white hover:bg-primary-hover"
              >
                See my reports
              </Link>
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-10 items-center justify-center rounded-full px-5 text-[0.8125rem] font-semibold text-foreground/70 hover:bg-(--hover)"
              >
                Send another
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={top} className="scroll-mt-24 space-y-3">
      {/* Progress: four slim bars with the step names */}
      <ol className="grid grid-cols-4 gap-1.5" aria-label="Steps">
        {STEPS.map((s, k) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => k < step && go(k)}
              disabled={k > step}
              aria-current={k === step ? "step" : undefined}
              className="group block w-full text-left disabled:cursor-default"
            >
              <span
                className={cn(
                  "block h-1 rounded-full transition-colors",
                  k <= step ? "bg-primary" : "bg-(--field-line)",
                )}
              />
              <span
                className={cn(
                  "mt-1.5 block truncate text-[0.6875rem]",
                  k === step
                    ? "font-semibold text-foreground"
                    : k < step
                      ? "text-foreground/70 group-hover:text-foreground"
                      : "text-muted",
                )}
              >
                <span className="hidden sm:inline">{k + 1}. </span>
                {s}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <section className="rounded-[7px] bg-(--card)">
        {step === 0 && (
          <Step
            title="What did you see?"
            note="Pick the one that fits best. You can explain in your own words later."
          >
            <div
              role="radiogroup"
              aria-label="What you saw"
              className="grid gap-2 sm:grid-cols-2"
            >
              {KINDS.map((k) => {
                const on = v.kind === k.key;
                return (
                  <button
                    key={k.key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => put("kind", k.key)}
                    className={cn(
                      "flex items-center gap-3 rounded-md border px-3 py-2.5 text-left transition-colors",
                      on
                        ? "border-primary bg-(--tint)"
                        : "border-(--field-line) hover:border-foreground/25",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full",
                        on
                          ? "bg-primary text-white"
                          : "bg-(--pill) text-(--ink-accent)",
                      )}
                    >
                      <k.icon className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.8125rem] font-semibold text-foreground">
                        {k.label}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {k.hint}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.kind && (
              <p className="text-xs text-primary">{errors.kind}</p>
            )}
            <Choice
              label="Kind of project"
              required
              options={CATEGORIES}
              placeholder="Choose a category"
              value={v.category}
              onChange={(x) => put("category", x)}
              error={errors.category}
            />
          </Step>
        )}

        {step === 1 && (
          <Step
            title="Where is it?"
            note="The more exact, the easier it is for others to check."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Choice
                label="State"
                required
                options={STATES}
                placeholder="Choose a state"
                value={v.state}
                onChange={(x) => put("state", x)}
                error={errors.state}
              />
              <Input
                label="LGA"
                required
                placeholder="e.g. Anka"
                value={v.lga}
                onChange={(e) => put("lga", e.target.value)}
                error={errors.lga}
              />
            </div>
            <Input
              label="Community or landmark"
              placeholder="e.g. Behind the Central Mosque, Anka"
              value={v.place}
              onChange={(e) => put("place", e.target.value)}
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={locate}
                disabled={locating}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-(--field-line) px-3.5 text-[0.8125rem] font-semibold text-foreground hover:bg-(--hover) disabled:opacity-60"
              >
                <NearMeIcon className="size-4" />
                {locating
                  ? "Finding you…"
                  : coords
                    ? "Update location"
                    : "Use my location"}
              </button>
              {coords && (
                <span className="text-xs text-muted">
                  Pinned at <span className="text-foreground">{coords}</span>
                </span>
              )}
            </div>
          </Step>
        )}

        {step === 2 && (
          <Step
            title="What did you find?"
            note="Say what was promised, what you saw, and when. Photos make a report much stronger."
          >
            <Area
              label="In your own words"
              required
              rows={5}
              placeholder="e.g. The classroom block was meant to be finished in March. The roof is still missing and no one has been on site for weeks."
              value={v.story}
              onChange={(e) => put("story", e.target.value)}
              error={errors.story}
              maxLength={1500}
              counter
            />
            <Input
              label="When did you see it?"
              type="date"
              value={v.seen}
              onChange={(e) => put("seen", e.target.value)}
              className="sm:max-w-60"
            />
            <div>
              <p className="mb-1.5 text-xs font-semibold text-foreground/80">
                Photos <span className="font-normal text-muted">(up to 6)</span>
              </p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {photos.map((p) => (
                  <div
                    key={p.id}
                    className="group relative aspect-square overflow-hidden rounded-md bg-(--subtle)"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- a local preview */}
                    <img
                      src={p.url}
                      alt=""
                      className="size-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(p.url);
                        setPhotos((ps) => ps.filter((x) => x.id !== p.id));
                      }}
                      aria-label="Remove photo"
                      className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-black/60 text-white"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        aria-hidden
                        className="size-3"
                      >
                        <path d="M7 7l10 10M17 7 7 17" />
                      </svg>
                    </button>
                  </div>
                ))}
                {photos.length < 6 && (
                  <button
                    type="button"
                    onClick={() => picker.current?.click()}
                    className="flex aspect-square flex-col items-center justify-center gap-1 rounded-md border-[1.5px] border-dashed border-(--field-line) text-muted transition-colors hover:border-primary/60 hover:text-foreground"
                  >
                    <PhotoIcon className="size-5" />
                    <span className="text-[0.6875rem] font-medium">Add</span>
                  </button>
                )}
              </div>
              <input
                ref={picker}
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  addPhotos(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>
          </Step>
        )}

        {step === 3 && (
          <Step
            title="Your smart report"
            note="Written from your answers. Check it, then send."
          >
            {/* The report as it will read */}
            <div className="rounded-md border border-(--field-line) p-4">
              <p className="flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-wide text-(--ink-accent) uppercase">
                <SmartReportIcon className="size-3.5" />
                Smart summary
              </p>
              <h3 className="mt-1.5 text-[0.9375rem] font-semibold text-foreground">
                {title}
              </h3>
              <dl className="mt-3 grid gap-x-6 gap-y-2 text-[0.8125rem] sm:grid-cols-2">
                <Fact label="What">{kind?.label}</Fact>
                <Fact label="Project">{v.category}</Fact>
                <Fact label="Where">
                  {[v.place.trim(), v.lga.trim(), v.state]
                    .filter(Boolean)
                    .join(", ")}
                </Fact>
                <Fact label="Seen">
                  {v.seen ? formatDate(v.seen) : "Not given"}
                </Fact>
                {coords && <Fact label="Pinned">{coords}</Fact>}
                <Fact label="Evidence">
                  {photos.length
                    ? `${photos.length} photo${photos.length > 1 ? "s" : ""}`
                    : "No photos"}
                </Fact>
              </dl>
              <p className="mt-3 border-t border-(--line) pt-3 text-[0.8125rem]/6 text-foreground/80">
                {v.story.trim()}
              </p>
            </div>

            {/* Campaigns already tracking this */}
            <div>
              <p className="text-xs font-semibold text-foreground/80">
                Link it to a campaign
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {matches.length
                  ? "These campaigns already track this kind of project nearby. Linking puts your report in front of their followers."
                  : "No campaign tracks this yet. Your report can start one."}
              </p>
              {matches.length > 0 && (
                <ul className="mt-2.5 space-y-2">
                  {matches.map((c) => {
                    const on = v.linked.includes(c.id);
                    return (
                      <li key={c.id}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={on}
                          onClick={() =>
                            put(
                              "linked",
                              on
                                ? v.linked.filter((x) => x !== c.id)
                                : [...v.linked, c.id],
                            )
                          }
                          className={cn(
                            "flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-left transition-colors",
                            on
                              ? "border-primary bg-(--tint)"
                              : "border-(--field-line) hover:border-foreground/25",
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-5 shrink-0 place-items-center rounded-[5px] border-[1.5px]",
                              on
                                ? "border-primary bg-primary text-white"
                                : "border-foreground/25",
                            )}
                          >
                            {on && (
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={3}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden
                                className="size-3"
                              >
                                <path d="m5 12.5 4.5 4.5L19 7.5" />
                              </svg>
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[0.8125rem] font-semibold text-foreground">
                              {c.title}
                            </span>
                            <span className="block text-xs text-muted">
                              {c.lga}, {c.state} · {c.followers} following
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <Switch
              label="Send anonymously"
              description="Your name isn't shown on the report. The team can still reach you if you're signed in."
              checked={v.anonymous}
              onChange={(on) => put("anonymous", on)}
            />
          </Step>
        )}

        {/* Back · Next (or Send) */}
        <div className="flex items-center justify-between gap-2 border-t border-(--line) px-5 py-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => go(step - 1)}
              className="inline-flex h-10 items-center gap-1 rounded-full px-4 text-[0.8125rem] font-semibold text-foreground/70 hover:bg-(--hover)"
            >
              <ChevronRightIcon className="size-4 rotate-180" />
              Back
            </button>
          ) : (
            <span />
          )}
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => go(step + 1)}
              className="inline-flex h-10 items-center gap-1 rounded-full bg-primary pr-4 pl-5 text-[0.8125rem] font-semibold text-white hover:bg-primary-hover"
            >
              {step === STEPS.length - 2 ? "Review" : "Next"}
              <ChevronRightIcon className="size-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={send}
              className="inline-flex h-10 items-center rounded-full bg-primary px-6 text-[0.8125rem] font-semibold text-white hover:bg-primary-hover"
            >
              Send report
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function Step({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <div className="ftm-pop space-y-4 px-5 pt-5 pb-5">
      <div>
        <h2 className="text-[0.9375rem] font-semibold text-foreground">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-muted">{note}</p>
      </div>
      {children}
    </div>
  );
}

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-2">
      <dt className="w-16 shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-foreground">{children || "—"}</dd>
    </div>
  );
}

/** A short reference from the report's content, e.g. "SR-4K9QZ". */
function reference(text: string) {
  let h = 2166136261;
  for (let k = 0; k < text.length; k++) {
    h ^= text.charCodeAt(k);
    h = Math.imul(h, 16777619);
  }
  return `SR-${(h >>> 0).toString(36).toUpperCase().slice(0, 5).padStart(5, "0")}`;
}

/** "2026-11-28" → "28 Nov 2026" (no clock reads, so safe anywhere). */
function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return y && m && d ? `${d} ${months[m - 1]} ${y}` : iso;
}
