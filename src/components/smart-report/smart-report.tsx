"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { CampaignRows } from "@/components/dashboard/campaign-row";
import { Area, Choice, Input, Switch } from "@/components/dashboard/form-bits";
import { Button, ButtonLink } from "@/components/dashboard/kit/button";
import { PhotoThumb } from "@/components/dashboard/kit/photo-thumb";
import {
  CheckCircleIcon,
  ChevronRightIcon,
  PhotoIcon,
} from "@/components/icons";
import { ReportCard } from "@/components/smart-report/report-card";
import { StepBar } from "@/components/smart-report/step-bar";
import { useCampaigns } from "@/hooks/use-campaigns";
import { usePlaces } from "@/hooks/use-places";
import { call, createReport, updateReport } from "@/lib/api";
import { restoreSession, useSession } from "@/lib/auth/session";
import { useDraft, type Draft } from "@/lib/reports/draft";
import { DELIVERY, toReport, type LiveReport } from "@/lib/reports/live";
import { cn } from "@/lib/utils";

/*
 * Smart report: tell us what you saw at a public project in four short
 * steps (what · where · evidence · review), then send it to our team, who
 * check it before it's published. Used on the dashboard and on the public
 * site. The API only takes reports from people who are signed in, so a
 * visitor writes theirs, logs in, and finds it here ready to send (see
 * lib/reports/draft). Also used to change a report you already sent.
 *
 * Uses the dashboard's colour tokens; the public page loads them too.
 */
const STEPS = ["What you saw", "Where", "Evidence", "Review"] as const;

/** Reports are for Nigeria: its number in the API. */
const NIGERIA = 1;

/** The API's limits. */
const MAX = { project: 100, story: 500 };

const BACK_HERE = `?next=${encodeURIComponent("/smart-report")}`;

type Field = "delivery" | "project" | "state" | "lga" | "story" | "photo";
type Errors = Partial<Record<Field, string>>;

/** The API's names for our fields, and the step each one is on. */
const FIELDS: Record<string, { field: Field; step: number }> = {
  delivery_status: { field: "delivery", step: 0 },
  project_name: { field: "project", step: 0 },
  state_id: { field: "state", step: 1 },
  lga_id: { field: "lga", step: 1 },
  description: { field: "story", step: 2 },
  photo: { field: "photo", step: 2 },
};

function check(step: number, d: Draft) {
  const e: Errors = {};
  if (step === 0) {
    if (d.project.trim().length < 2) e.project = "Name the project.";
    if (!d.delivery) e.delivery = "Choose how the project is.";
  }
  if (step === 1) {
    if (!d.stateId) e.state = "Choose the state.";
    if (!d.lga) e.lga = "Choose the LGA.";
  }
  if (step === 2 && d.story.trim().length < 20)
    e.story = "Tell us a little more (at least 20 characters).";
  return e;
}

export function SmartReport() {
  const session = useSession();
  // The public site doesn't look for a session by itself.
  useEffect(() => void restoreSession(), []);

  const { draft: d, put: keep, clear } = useDraft();
  const { step, editing } = d;
  const { states, lgas, problem: noPlaces } = usePlaces(NIGERIA, d.stateId);
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  // Stops a double click sending twice, before `busy` is even drawn.
  const sending = useRef(false);
  const [sent, setSent] = useState<{
    report: LiveReport;
    changed: boolean;
  } | null>(null);
  const top = useRef<HTMLDivElement>(null);

  // Once it's sent and you leave this page, the form is back.
  useEffect(() => {
    if (!sent) return;
    return () => setSent(null);
  }, [sent]);

  const put = (patch: Partial<Draft>, field?: Field) => {
    keep(patch);
    if (field) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const toTop = () =>
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const go = (to: number) => {
    setProblem(undefined);
    if (to > step) {
      const e = check(step, d);
      setErrors(e);
      if (Object.keys(e).length) return;
    }
    put({ step: to });
    toTop();
  };

  const send = async () => {
    if (sending.current) return;
    setProblem(undefined);
    const lga = lgas.find((l) => l.label === d.lga);
    if (!d.delivery || !d.stateId || !lga) {
      setErrors({ lga: "Please choose the LGA again." });
      return put({ step: 1 });
    }

    sending.current = true;
    setBusy(true);
    const body = {
      project_name: d.project.trim(),
      state_id: d.stateId,
      lga_id: Number(lga.value),
      delivery_status: d.delivery,
      description: d.story.trim(),
      is_anonymous: d.anonymous,
      photo: d.photo?.file,
    };
    const r = await call(
      editing?.mine
        ? updateReport({ path: { id: editing.mine.apiId }, body })
        : createReport({ body }),
    );
    if (r.ok) {
      setSent({ report: toReport(r.body.data), changed: !!editing });
      clear();
      toTop();
    } else {
      const named = Object.entries(r.fields).flatMap(([k, message]) =>
        FIELDS[k] ? [{ ...FIELDS[k], message }] : [],
      );
      if (named.length) {
        // Back to the first step with something to put right.
        setErrors(Object.fromEntries(named.map((x) => [x.field, x.message])));
        put({ step: Math.min(...named.map((x) => x.step)) });
      } else
        setProblem(
          r.status === 413
            ? "That photo is too large. Try a smaller one."
            : !editing && (r.status === 0 || r.status >= 500)
              ? // It may have gone through before the connection dropped.
                "We didn’t get an answer. Check “My reports” before you try again, in case it was sent."
              : r.message,
        );
    }
    sending.current = false;
    setBusy(false);
  };

  if (sent)
    return (
      <div ref={top} className="scroll-mt-24 space-y-3">
        <Sent {...sent} onAnother={() => setSent(null)} />
      </div>
    );

  const state = states.find((s) => Number(s.value) === d.stateId)?.label ?? "";

  return (
    <div ref={top} className="scroll-mt-24 space-y-3">
      {editing && (
        <div className="flex items-start justify-between gap-3 rounded-[7px] bg-(--card) py-3 pr-3 pl-4 text-[0.8125rem]">
          <div className="min-w-0 self-center">
            <p className="font-semibold text-foreground">
              Changing report {editing.id}
            </p>
            {editing.mine?.note && (
              <p className="mt-0.5 [overflow-wrap:anywhere] text-muted">
                Our team: {editing.mine.note}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => {
              clear();
              setErrors({});
              setProblem(undefined);
            }}
          >
            Cancel
          </Button>
        </div>
      )}

      <StepBar steps={STEPS} step={step} onBack={go} />

      <section className="rounded-[7px] bg-(--card)">
        {step === 0 && (
          <Step
            title="What did you see?"
            note="Name the project, then pick the one that fits best."
          >
            <Input
              label="Project"
              required
              placeholder="e.g. Primary health centre, Anka"
              value={d.project}
              onChange={(e) => put({ project: e.target.value }, "project")}
              error={errors.project}
              maxLength={MAX.project}
              counter
            />
            <div
              role="radiogroup"
              aria-label="How the project is"
              className="grid gap-2 sm:grid-cols-2"
            >
              {DELIVERY.map((k) => {
                const on = d.delivery === k.key;
                return (
                  <button
                    key={k.key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => put({ delivery: k.key }, "delivery")}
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
            {errors.delivery && (
              <p className="text-xs text-primary">{errors.delivery}</p>
            )}
          </Step>
        )}

        {step === 1 && (
          <Step title="Where is it?" note="So the right people can check it.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Choice
                label="State"
                required
                options={states.map((s) => s.label)}
                placeholder="Choose a state"
                value={state}
                onChange={(x) => {
                  const id = Number(states.find((s) => s.label === x)?.value);
                  if (id !== d.stateId) put({ stateId: id, lga: "" }, "state");
                }}
                error={errors.state}
              />
              <Choice
                label="LGA"
                required
                options={lgas.map((l) => l.label)}
                placeholder={d.stateId ? "Choose an LGA" : "State first"}
                value={d.lga}
                onChange={(lga) => put({ lga }, "lga")}
                error={errors.lga}
              />
            </div>
            {noPlaces && <p className="text-xs text-primary">{noPlaces}</p>}
          </Step>
        )}

        {step === 2 && (
          <Step
            title="What did you find?"
            note="Say exactly where it is, what was promised, what you saw and when."
          >
            <Area
              label="In your own words"
              required
              rows={5}
              placeholder="e.g. The classroom block behind the Central Mosque was meant to be finished in March. On 12 November the roof was still missing and no one was on site."
              value={d.story}
              onChange={(e) => put({ story: e.target.value }, "story")}
              error={errors.story}
              maxLength={MAX.story}
              counter
            />
            <Photo
              url={d.photo?.url}
              saved={editing?.photo}
              error={errors.photo}
              onPick={(file) =>
                put(
                  { photo: { file, url: URL.createObjectURL(file) } },
                  "photo",
                )
              }
              onRemove={() => put({ photo: undefined }, "photo")}
            />
          </Step>
        )}

        {step === 3 && d.delivery && (
          <Step
            title="Check your report"
            note="Our team reads it first. Once they approve it, everyone can see it."
          >
            <ReportCard
              report={{
                id: "",
                project: d.project.trim(),
                delivery: d.delivery,
                state,
                lga: d.lga,
                story: d.story.trim(),
                photo: d.photo?.url ?? editing?.photo,
                time: "",
              }}
              className="rounded-md border border-(--field-line)"
            />
            <Switch
              label="Send anonymously"
              description="Your name is never shown in public. Turn this on to mark the report anonymous for our team too."
              checked={d.anonymous}
              onChange={(anonymous) => put({ anonymous })}
            />
            {problem && (
              <p role="alert" className="text-[0.8125rem] text-primary">
                {problem}
              </p>
            )}
            {session.status === "out" && (
              <p className="text-[0.8125rem] text-muted">
                You need an account to send it. We’ll keep your report while you
                log in. New here?{" "}
                <Link
                  href={`/register${BACK_HERE}`}
                  className="font-semibold text-(--ink-accent) hover:underline"
                >
                  Create an account
                </Link>
              </p>
            )}
          </Step>
        )}

        {/* Back · Next (or Send) */}
        <div className="flex items-center justify-between gap-2 border-t border-(--line) px-5 py-3">
          {step > 0 ? (
            <Button
              variant="ghost"
              disabled={busy}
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
          ) : session.status === "out" ? (
            <ButtonLink href={`/login${BACK_HERE}`} className="px-6">
              Log in to send
            </ButtonLink>
          ) : session.status === "error" ? (
            <Button onClick={() => void restoreSession()}>Connect again</Button>
          ) : (
            <Button
              onClick={() => void send()}
              disabled={busy || session.status !== "in"}
              className="px-6"
            >
              {busy ? "Sending…" : editing ? "Send changes" : "Send report"}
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
  children: ReactNode;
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

/** One photo, picked or dropped. */
function Photo({
  url,
  saved,
  error,
  onPick,
  onRemove,
}: {
  url?: string;
  /** The photo already on a sent report: it can be changed, not removed. */
  saved?: string;
  error?: string;
  onPick: (file: File) => void;
  onRemove: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const take = (file?: File) => {
    if (file?.type.startsWith("image/")) onPick(file);
  };
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold text-foreground/80">Photo</p>
      {url && (
        <PhotoThumb
          src={url}
          onRemove={onRemove}
          className="mb-2 aspect-[16/9] sm:max-w-sm"
        />
      )}
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files[0]);
        }}
        className={cn(
          "flex h-10 w-full items-center justify-center gap-2 rounded-md border-[1.5px] border-dashed text-[0.8125rem] font-semibold text-foreground transition-colors",
          over
            ? "border-primary bg-(--tint)"
            : "border-(--field-line) hover:border-primary/60",
        )}
      >
        <PhotoIcon className="size-4 text-muted" />
        {url || saved ? "Change the photo" : "Add a photo"}
      </button>
      <p
        className={cn("mt-1.5 text-xs", error ? "text-primary" : "text-muted")}
      >
        {error ??
          "A photo makes a report much stronger. The location saved inside it is removed."}
      </p>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/** After sending: the reference, what's next, and campaigns close by. */
function Sent({
  report,
  changed,
  onAnother,
}: {
  report: LiveReport;
  changed: boolean;
  onAnother: () => void;
}) {
  const near = useCampaigns(
    report.stateId ? { state_id: report.stateId, per_page: 3 } : null,
  ).list;
  return (
    <>
      <div className="rounded-[7px] bg-(--card) px-6 py-12 text-center">
        <CheckCircleIcon active className="mx-auto size-12 text-primary" />
        <h2 className="mt-4 text-lg font-semibold text-foreground">
          {changed ? "Changes sent" : "Report sent"}
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
          Our team will check “{report.project}” before it’s published. Your
          reference is{" "}
          <span className="font-semibold whitespace-nowrap text-foreground">
            {report.id}
          </span>
          .
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <ButtonLink href="/smart-report/mine">See my reports</ButtonLink>
          <Button variant="ghost" onClick={onAnother}>
            Send another
          </Button>
        </div>
      </div>
      {near.length > 0 && (
        <section className="rounded-[7px] bg-(--card) px-5 pt-4 pb-2">
          <h2 className="text-sm font-semibold text-foreground">
            Campaigns in {report.state}
          </h2>
          <CampaignRows campaigns={near} note={(c) => c.status} />
        </section>
      )}
    </>
  );
}
