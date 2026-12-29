"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { CampaignCard } from "@/components/dashboard/campaign-card";
import { Button, ButtonLink } from "@/components/dashboard/kit/button";
import {
  Area,
  Choice,
  FormActions,
  FormSection,
  Input,
  MoneyField,
  PhotoDrop,
  Switch,
} from "@/components/dashboard/form-bits";
import { PageGrid, PageIntro, Panel } from "@/components/dashboard/ui";
import { CheckCircleIcon, ChevronRightIcon } from "@/components/icons";
import { useCategories } from "@/hooks/use-categories";
import { usePlaces } from "@/hooks/use-places";
import { countryById } from "@/lib/analytics/countries";
import { call, createCampaign } from "@/lib/api";
import { useSession } from "@/lib/auth/session";
import { refreshCampaigns } from "@/lib/campaigns/actions";
import { statusId } from "@/lib/campaigns/live";
import type { Campaign, CampaignStatus } from "@/lib/dashboard/campaigns";
import { useMe } from "@/lib/dashboard/me-store";

/*
 * Start a campaign, with the same fields as the live platform: title,
 * project category and status; state and LGA; the story and a photo; and,
 * if the project has a budget, the budget and amount spent. On the side, a
 * live preview of the campaign card and a few tips. Submitting checks each
 * section, sends it to the API, then links to the new campaign. The states
 * are those of the person's own country.
 */
const NEW_STATUSES: CampaignStatus[] = [
  "Not started",
  "Ongoing",
  "Completed",
  "Stopped",
];

type Values = {
  title: string;
  category: string;
  status: string;
  state: string;
  lga: string;
  story: string;
  hasBudget: boolean;
  budget: string;
  spent: string;
};

const EMPTY: Values = {
  title: "",
  category: "",
  status: "",
  state: "",
  lga: "",
  story: "",
  hasBudget: false,
  budget: "",
  spent: "",
};

type Errors = Partial<Record<keyof Values, string>>;

/** The API's limit for a budget or an amount spent. */
const MOST = 2_000_000_000;
const TOO_MUCH = "The most we can record is 2 billion.";

/** The API's names for our fields, to show its messages in place. */
const FIELDS: Record<string, keyof Values> = {
  title: "title",
  description: "story",
  category_id: "category",
  status: "status",
  state_id: "state",
  lga_id: "lga",
  project_budget: "budget",
  budget_spent: "spent",
};

function check(v: Values) {
  const e: Errors = {};
  if (v.title.trim().length < 10)
    e.title = "Give your campaign a clear title (at least 10 characters).";
  if (!v.category) e.category = "Choose the kind of project.";
  if (!v.status) e.status = "Choose where the project is at.";
  if (!v.state) e.state = "Choose the state.";
  if (!v.lga) e.lga = "Choose the LGA.";
  if (v.story.trim().length < 40)
    e.story = "Tell people a bit more (at least 40 characters).";
  if (v.hasBudget && !Number(v.budget))
    e.budget = "Add the budget, or turn this off.";
  if (v.hasBudget && v.budget && v.spent && Number(v.spent) > Number(v.budget))
    e.spent = "Amount spent is more than the budget. Check the figures.";
  if (v.hasBudget && Number(v.budget) > MOST) e.budget = TOO_MUCH;
  if (v.hasBudget && Number(v.spent) > MOST) e.spent = TOO_MUCH;
  return e;
}

export function CreateCampaignPage({
  categories: given,
}: {
  categories: { id: number; name: string }[];
}) {
  const categories = useCategories(given);
  const me = useMe().person;
  const session = useSession();
  const country = (session.status === "in" && session.user?.country_id) || 1;
  const currency = countryById.get(country)?.currency;
  const [v, setV] = useState<Values>(EMPTY);
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  // Stops a double click publishing twice, before `busy` is even drawn.
  const sending = useRef(false);
  const [done, setDone] = useState<{ id: string; title: string } | null>(null);

  const [stateId, setStateId] = useState<number>();
  const { states, lgas, problem: noPlaces } = usePlaces(country, stateId);

  // Once it's sent and you leave this page (or start another), the form
  // begins again empty.
  useEffect(() => {
    if (!done) return;
    return () => {
      setV(EMPTY);
      setPhoto(null);
      setStateId(undefined);
      setDone(null);
    };
  }, [done]);

  const put = <K extends keyof Values>(k: K, x: Values[K]) => {
    setV((s) => ({ ...s, [k]: x }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const preview: Campaign = {
    id: "preview",
    title: v.title.trim() || "Your campaign title",
    excerpt:
      v.story.trim() ||
      "A short line about the project and what you want people to do.",
    body: [],
    author: me,
    time: "Just now",
    state: v.state || "State",
    lga: v.lga || "LGA",
    status: (v.status || "Not started") as CampaignStatus,
    category: v.category || "Category",
    currency,
    budget: v.hasBudget && v.budget ? Number(v.budget) : undefined,
    spent: v.hasBudget && v.spent ? Number(v.spent) : undefined,
    cover: photo?.url,
    likes: 0,
    followers: 0,
    comments: [],
  };

  const show = (e: Errors) => {
    setErrors(e);
    document
      .querySelector(`[data-field="${Object.keys(e)[0]}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const submit = async () => {
    if (sending.current) return;
    const e = check(v);
    setProblem(undefined);
    show(e);
    if (Object.keys(e).length) return;

    const category = categories.find((x) => x.name === v.category);
    const lga = lgas.find((x) => x.label === v.lga);
    const status = statusId(v.status);
    if (!category || !stateId || !lga || !status)
      return setProblem("Please check the category, state and LGA.");

    sending.current = true;
    setBusy(true);
    const r = await call(
      createCampaign({
        body: {
          title: v.title.trim(),
          description: v.story.trim(),
          status,
          category_id: category.id,
          state_id: stateId,
          lga_id: Number(lga.value),
          has_budget: v.hasBudget ? "1" : "0",
          project_budget: v.hasBudget ? Number(v.budget) : undefined,
          budget_spent: v.hasBudget && v.spent ? Number(v.spent) : undefined,
          cover_image: photo?.file,
        },
      }),
    );
    if (r.ok) {
      // If this fails, the lists catch up by themselves in about a minute.
      await refreshCampaigns().catch(() => {});
      setDone({ id: r.body.data.public_id, title: r.body.data.title });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      const named = Object.entries(r.fields).flatMap(([k, m]) =>
        FIELDS[k] ? [[FIELDS[k], m]] : [],
      );
      if (named.length) show(Object.fromEntries(named));
      setProblem(
        r.status === 413
          ? "That photo is too large. Try a smaller one."
          : r.status === 0 || r.status >= 500
            ? // It may have gone through before the connection dropped.
              "We didn’t get an answer. Check “My campaigns” before you try again, in case it was published."
            : r.message,
      );
    }
    sending.current = false;
    setBusy(false);
  };

  if (done) {
    return (
      <PageGrid>
        <Panel className="mx-auto w-full max-w-xl py-14 text-center">
          <CheckCircleIcon active className="mx-auto size-12 text-primary" />
          <h1 className="mt-4 text-lg font-semibold text-foreground">
            Your campaign is live
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            “{done.title}” is now on Follow The Money. Share it so people in{" "}
            {preview.state} can start tracking with you.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <ButtonLink href={`/campaigns/${done.id}`}>
              See your campaign
            </ButtonLink>
            <Button variant="ghost" onClick={() => setDone(null)}>
              Start another
            </Button>
          </div>
        </Panel>
      </PageGrid>
    );
  }

  return (
    <PageGrid
      top={
        <>
          <nav
            aria-label="Breadcrumb"
            className="hidden items-center gap-1 text-xs text-muted lg:flex"
          >
            <Link href="/campaigns" className="hover:text-foreground">
              Campaigns
            </Link>
            <ChevronRightIcon className="size-3.5" />
            <span className="text-foreground">New campaign</span>
          </nav>
          <PageIntro
            title="New campaign"
            description="Track a public project and get people in your area to follow it with you."
          />
        </>
      }
      aside={
        <>
          <div>
            <p className="mb-2 px-1 text-xs font-semibold text-muted">
              Preview
            </p>
            <div inert className="pointer-events-none">
              <CampaignCard campaign={preview} />
            </div>
          </div>
          <Panel className="p-5">
            <h2 className="text-sm font-semibold text-foreground">
              Tips for a strong campaign
            </h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs/5 text-foreground/70 marker:text-foreground/30">
              <li>Name the project and the place in the title.</li>
              <li>Say what was promised, and what you can see today.</li>
              <li>Add a photo from the site if you can.</li>
              <li>Use the figures from the budget or FAAC report.</li>
            </ul>
          </Panel>
        </>
      }
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="space-y-3"
      >
        <FormSection
          step={1}
          title="The project"
          description="What are you tracking, where is it, and where is it at?"
        >
          <div data-field="title">
            <Input
              label="Campaign title"
              required
              placeholder="e.g. Finish the Tsangaya school block in Anka"
              value={v.title}
              onChange={(e) => put("title", e.target.value)}
              error={errors.title}
              maxLength={120}
              counter
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div data-field="category">
              <Choice
                label="Project category"
                required
                options={categories.map((x) => x.name)}
                placeholder="Choose a category"
                value={v.category}
                onChange={(x) => put("category", x)}
                error={errors.category}
              />
            </div>
            <div data-field="status">
              <Choice
                label="Campaign status"
                required
                options={NEW_STATUSES}
                placeholder="Choose a status"
                value={v.status}
                onChange={(x) => put("status", x)}
                error={errors.status}
              />
            </div>
            <div data-field="state">
              <Choice
                label="State"
                required
                options={states.map((x) => x.label)}
                placeholder="Choose a state"
                value={v.state}
                onChange={(x) => {
                  put("state", x);
                  put("lga", "");
                  setStateId(
                    Number(states.find((s) => s.label === x)?.value) ||
                      undefined,
                  );
                }}
                error={errors.state}
              />
            </div>
            <div data-field="lga">
              <Choice
                label="LGA"
                required
                options={lgas.map((x) => x.label)}
                placeholder={
                  v.state ? "Choose an LGA" : "Choose the state first"
                }
                value={v.lga}
                onChange={(x) => put("lga", x)}
                error={errors.lga ?? noPlaces}
              />
            </div>
          </div>
        </FormSection>

        <FormSection
          step={2}
          title="The story"
          description="What was promised, what's happening, and what you want people to do."
        >
          <div data-field="story">
            <Area
              label="Campaign details"
              required
              rows={6}
              placeholder="Tell people what you found…"
              value={v.story}
              onChange={(e) => put("story", e.target.value)}
              error={errors.story}
              maxLength={2000}
              counter
            />
          </div>
          <PhotoDrop
            label="Campaign photo"
            hint="A photo of the site works best. JPG or PNG."
            onChange={setPhoto}
          />
        </FormSection>

        <FormSection
          step={3}
          title="The money"
          description="Optional. Add the figures if the project has a published budget."
        >
          <Switch
            label="This project has a budget"
            description="From the budget, a FAAC report or the contract."
            checked={v.hasBudget}
            onChange={(on) => put("hasBudget", on)}
          />
          {v.hasBudget && (
            <div className="ftm-rise grid gap-4 sm:grid-cols-2">
              <div data-field="budget">
                <MoneyField
                  label="Project budget"
                  currency={currency}
                  value={v.budget}
                  onChange={(x) => put("budget", x)}
                  error={errors.budget}
                />
              </div>
              <div data-field="spent">
                <MoneyField
                  label="Amount spent (if known)"
                  currency={currency}
                  value={v.spent}
                  onChange={(x) => put("spent", x)}
                  error={errors.spent}
                />
              </div>
            </div>
          )}
        </FormSection>

        {problem && (
          <p role="alert" className="text-[0.8125rem] text-primary">
            {problem}
          </p>
        )}
        <FormActions
          cancelHref="/campaigns"
          submit="Publish campaign"
          busy={busy}
        />
      </form>
    </PageGrid>
  );
}
