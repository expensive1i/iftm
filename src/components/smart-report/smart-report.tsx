"use client";

import { useMemo, useRef, useState } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import { Area, Choice, Input, Switch } from "@/components/dashboard/form-bits";
import { Button, ButtonLink } from "@/components/dashboard/kit/button";
import { PhotoThumb } from "@/components/dashboard/kit/photo-thumb";
import { usePhotoPicks } from "@/components/dashboard/kit/use-photo-picks";
import {
  CampaignsIcon,
  CheckIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  EyeOffIcon,
  FlagIcon,
  HeartIcon,
  NearMeIcon,
  PhotoIcon,
  ProfileIcon,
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
import { useMe } from "@/lib/dashboard/me-store";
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
  const pics = usePhotoPicks(6);
  const { photos } = pics;
  const [coords, setCoords] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>(
    {},
  );
  const [sent, setSent] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const put = <K extends keyof Values>(k: K, x: Values[K]) => {
    setV((s) => ({ ...s, [k]: x }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const kind = KINDS.find((k) => k.key === v.kind);
  // Signed in, the preview shows you; on the public site, just "You".
  const signedIn = useMe().person;
  const me = mode === "dashboard" ? signedIn : null;

  // The report as it will read: a title written from the answers.
  const title = useMemo(() => {
    const what = PROJECT_WORDS[v.category] ?? "public";
    // The LGA reads best in a title; a long landmark goes in the details.
    const spot = v.lga.trim() || short(v.place, 28);
    const where = [spot, v.state].filter(Boolean).join(", ");
    return `${kind?.word ?? "Report on"} ${what} project${where ? ` in ${where}` : ""}`;
  }, [kind, v.category, v.place, v.lga, v.state]);
  const where = [short(v.place, 60), v.lga.trim(), v.state]
    .filter(Boolean)
    .join(", ");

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

  const send = () => {
    // A short reference people can quote when they follow it up.
    const ref = reference(`${title}|${v.story}|${v.seen}|${photos.length}`);
    setSent(ref);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const reset = () => {
    pics.clear();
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
              <ButtonLink href="/register">
                Create an account to follow it
              </ButtonLink>
              <Button variant="ghost" onClick={reset}>
                Send another report
              </Button>
            </>
          ) : (
            <>
              <ButtonLink href="/profile/reports">See my reports</ButtonLink>
              <Button variant="ghost" onClick={reset}>
                Send another
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={top} className="scroll-mt-24 space-y-3">
      {/* Progress: four slim bars with the step names */}
      {/* Progress: one continuous line made of the four steps' segments
          (touching, no gaps), filling red as you go. Under it, each step's
          mark sits beside its name: a red tick once passed, a red ring with
          a pulsing dot for the current step, a grey ring for the rest.
          Click a passed step to go back to it. */}
      <ol className="grid grid-cols-4" aria-label="Steps">
        {STEPS.map((s, k) => {
          const state = k < step ? "done" : k === step ? "current" : "todo";
          return (
            <li key={s}>
              <button
                type="button"
                onClick={() => state === "done" && go(k)}
                disabled={state !== "done"}
                aria-current={state === "current" ? "step" : undefined}
                aria-label={`${s}${state === "done" ? " (done)" : ""}`}
                className="group block w-full text-left disabled:cursor-default"
              >
                <span
                  className={cn(
                    "relative block h-1.5 overflow-hidden bg-(--field-line)",
                    k === 0 && "rounded-l-full",
                    k === STEPS.length - 1 && "rounded-r-full",
                  )}
                >
                  <span
                    className="absolute inset-y-0 left-0 bg-primary transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      width:
                        state === "done"
                          ? "100%"
                          : state === "current"
                            ? "40%"
                            : "0%",
                    }}
                  />
                </span>
                <span className="mt-2.5 hidden min-w-0 items-center gap-1.5 pr-2 sm:flex">
                  <span
                    aria-hidden
                    className={cn(
                      "relative grid size-4 shrink-0 place-items-center rounded-full transition-colors duration-300",
                      state === "done" &&
                        "ftm-tick bg-primary text-white group-hover:bg-primary-hover",
                      state === "current" &&
                        "bg-(--card) ring-[1.5px] ring-primary ring-inset",
                      state === "todo" &&
                        "bg-(--card) ring-[1.5px] ring-(--field-line) ring-inset",
                    )}
                  >
                    {state === "done" && (
                      <CheckIcon draw strokeWidth={3.5} className="size-2.5" />
                    )}
                    {state === "current" && (
                      <span className="ftm-head size-1.5 rounded-full bg-primary" />
                    )}
                  </span>
                  <span
                    className={cn(
                      "truncate text-xs transition-colors",
                      state === "todo"
                        ? "text-muted"
                        : state === "current"
                          ? "font-semibold text-foreground"
                          : "font-medium text-foreground/70 group-hover:text-primary",
                    )}
                  >
                    {s}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {/* Phones: under the line, just the step you're on and how far. */}
      <p className="-mt-1 flex items-center justify-between text-xs sm:hidden">
        <span className="flex items-center gap-1.5 font-semibold text-foreground">
          <span
            aria-hidden
            className="grid size-4 place-items-center rounded-full ring-[1.5px] ring-primary ring-inset"
          >
            <span className="ftm-head size-1.5 rounded-full bg-primary" />
          </span>
          {STEPS[step]}
        </span>
        <span className="text-muted">
          {step + 1}/{STEPS.length}
        </span>
      </p>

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
            {/* The date and the photo box share a row and fill it; photos
                you add line up under them, across the full width. */}
            <div className="grid gap-4 sm:grid-cols-[13rem_minmax(0,1fr)]">
              <Input
                label="When did you see it?"
                type="date"
                value={v.seen}
                onChange={(e) => put("seen", e.target.value)}
              />
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <p className="text-xs font-semibold text-foreground/80">
                    Photos
                  </p>
                  <span className="text-[0.6875rem] text-muted">
                    {photos.length}/6
                  </span>
                </div>
                <button
                  type="button"
                  onClick={pics.open}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDropping(true);
                  }}
                  onDragLeave={() => setDropping(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDropping(false);
                    pics.add(e.dataTransfer.files);
                  }}
                  disabled={pics.full}
                  className={cn(
                    "flex h-10 w-full items-center justify-center gap-2 rounded-md border-[1.5px] border-dashed text-[0.8125rem] transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                    dropping
                      ? "border-primary bg-(--tint) text-foreground"
                      : "border-(--field-line) text-muted hover:border-primary/60 hover:text-foreground",
                  )}
                >
                  <PhotoIcon className="size-4" />
                  {pics.full ? (
                    "6 photos added"
                  ) : (
                    <span className="font-semibold whitespace-nowrap text-foreground">
                      Add photos
                    </span>
                  )}
                </button>
              </div>
            </div>
            {photos.length > 0 && (
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {photos.map((p) => (
                  <li key={p.id}>
                    <PhotoThumb
                      src={p.url}
                      onRemove={() => pics.remove(p.id)}
                      className="aspect-square"
                    />
                  </li>
                ))}
              </ul>
            )}
            <input {...pics.inputProps} />
          </Step>
        )}

        {step === 3 && (
          <Step
            title="Your smart report"
            note="Written from your answers. Check it, then send."
          >
            {/* The report as it will look once it's out */}
            <article className="overflow-hidden rounded-md border border-(--field-line)">
              <header className="flex items-center gap-2.5 px-4 pt-4">
                {v.anonymous || !me ? (
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-(--pill) text-(--ink-accent)">
                    <ProfileIcon className="size-[1.125rem]" />
                  </span>
                ) : (
                  <Avatar person={me} size="md" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {v.anonymous ? "Anonymous tracker" : (me?.name ?? "You")}
                  </p>
                  <p className="flex items-center gap-1 text-xs whitespace-nowrap text-muted">
                    <SmartReportIcon className="size-3.5 shrink-0" />
                    Smart report · Just now
                  </p>
                </div>
                {kind && (
                  <span className="hidden shrink-0 items-center gap-1 rounded-full bg-(--tint) px-2.5 py-1 text-[0.6875rem] font-semibold text-primary sm:inline-flex">
                    <kind.icon className="size-3.5" />
                    {kind.label}
                  </span>
                )}
              </header>

              <div className="px-4 pt-3 pb-4">
                <h3 className="text-[0.9375rem]/6 font-semibold text-foreground">
                  {title}
                </h3>
                <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted">
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <NearMeIcon className="size-3.5 shrink-0" />
                    <span className="truncate">{where}</span>
                  </span>
                  <span aria-hidden>·</span>
                  <span>{v.category}</span>
                  {v.seen && (
                    <>
                      <span aria-hidden>·</span>
                      <span>Seen {formatDate(v.seen)}</span>
                    </>
                  )}
                </p>
                <p className="mt-2.5 line-clamp-4 text-[0.8125rem]/6 text-foreground/80">
                  {v.story.trim()}
                </p>

                {photos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {photos.slice(0, 3).map((p, k) => (
                      <div
                        key={p.id}
                        className="relative aspect-[4/3] overflow-hidden rounded-[5px] bg-(--subtle)"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- a local preview */}
                        <img
                          src={p.url}
                          alt=""
                          className="size-full object-cover"
                        />
                        {k === 2 && photos.length > 3 && (
                          <span className="absolute inset-0 grid place-items-center bg-black/50 text-sm font-semibold text-white">
                            +{photos.length - 3}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* What backs it up */}
              <footer className="flex flex-wrap gap-x-4 gap-y-1 border-t border-(--line) px-4 py-2.5 text-xs text-muted">
                <Check on={photos.length > 0}>
                  {photos.length
                    ? `${photos.length} photo${photos.length > 1 ? "s" : ""}`
                    : "No photos"}
                </Check>
                <Check on={!!coords}>
                  {coords ? "Location pinned" : "No pin"}
                </Check>
                <Check on={!!v.seen}>{v.seen ? "Date given" : "No date"}</Check>
              </footer>
            </article>

            {/* Campaigns already tracking this */}
            <div>
              <p className="text-xs font-semibold text-foreground/80">
                Link it to a campaign
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {matches.length
                  ? "These campaigns track this kind of project nearby. Linking puts your report in front of their followers."
                  : "No campaign tracks this yet. Your report can start one."}
              </p>
              {matches.length > 0 && (
                <ul className="mt-2.5 divide-y divide-(--line) overflow-hidden rounded-md border border-(--field-line)">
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
                          className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-(--hover)"
                        >
                          <span className="relative size-10 shrink-0 overflow-hidden rounded-[5px] bg-(--subtle)">
                            {c.cover && (
                              // eslint-disable-next-line @next/next/no-img-element -- a small thumbnail
                              <img
                                src={c.cover}
                                alt=""
                                className="size-full object-cover"
                              />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[0.8125rem] font-semibold text-foreground">
                              {c.title}
                            </span>
                            <span className="block truncate text-xs text-muted">
                              {c.lga}, {c.state} ·{" "}
                              {c.followers.toLocaleString("en-NG")} following
                            </span>
                          </span>
                          <span
                            className={cn(
                              "grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] transition-colors",
                              on
                                ? "border-primary bg-primary text-white"
                                : "border-foreground/25",
                            )}
                          >
                            {on && <CheckIcon className="size-3" />}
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
            <Button
              variant="ghost"
              onClick={() => go(step - 1)}
              className="gap-1 px-4"
            >
              <ChevronRightIcon className="size-4 rotate-180" />
              Back
            </Button>
          ) : (
            <span />
          )}
          {step < STEPS.length - 1 ? (
            <Button onClick={() => go(step + 1)} className="gap-1 pr-4">
              {step === STEPS.length - 2 ? "Review" : "Next"}
              <ChevronRightIcon className="size-4" />
            </Button>
          ) : (
            <Button onClick={send} className="px-6">
              Send report
            </Button>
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

/** A small "what backs it up" item: a tick when it's there. */
function Check({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1",
        on && "font-medium text-foreground",
      )}
    >
      <span
        className={cn(
          "grid size-3.5 place-items-center rounded-full",
          on ? "bg-emerald-500 text-white" : "bg-(--field-line)",
        )}
      >
        {on && <CheckIcon strokeWidth={3.5} className="size-2" />}
      </span>
      {children}
    </span>
  );
}

/** Trim to `n` characters at a word, with "…". */
function short(text: string, n: number) {
  const t = text.trim().replace(/\s+/g, " ");
  if (t.length <= n) return t;
  const cut = t.slice(0, n);
  return `${cut.slice(0, cut.lastIndexOf(" ") > n / 2 ? cut.lastIndexOf(" ") : n).trim()}…`;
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
