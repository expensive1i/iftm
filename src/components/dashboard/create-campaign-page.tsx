"use client";

import Link from "next/link";
import { useState } from "react";

import { CampaignCard } from "@/components/dashboard/campaign-card";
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
import {
  CATEGORIES,
  STATES,
  type Campaign,
  type CampaignStatus,
  type Category,
} from "@/lib/dashboard/campaigns";
import { me } from "@/lib/dashboard/sample";

/*
 * Start a campaign, with the same fields as the live platform: title,
 * project category and status; state and LGA; the story and a photo; and,
 * if the project has a budget, the budget and amount spent. On the side, a
 * live preview of the campaign card and a few tips. Submitting checks each
 * section, then shows a "your campaign is live" note (the API comes later).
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

function check(v: Values) {
  const e: Partial<Record<keyof Values, string>> = {};
  if (v.title.trim().length < 10)
    e.title = "Give your campaign a clear title (at least 10 characters).";
  if (!v.category) e.category = "Choose the kind of project.";
  if (!v.status) e.status = "Choose where the project is at.";
  if (!v.state) e.state = "Choose the state.";
  if (!v.lga.trim()) e.lga = "Add the LGA.";
  if (v.story.trim().length < 40)
    e.story = "Tell people a bit more (at least 40 characters).";
  if (v.hasBudget && !v.budget) e.budget = "Add the budget, or turn this off.";
  if (v.hasBudget && v.budget && v.spent && Number(v.spent) > Number(v.budget))
    e.spent = "Amount spent is more than the budget. Check the figures.";
  return e;
}

export function CreateCampaignPage() {
  const [v, setV] = useState<Values>(EMPTY);
  const [photo, setPhoto] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>(
    {},
  );
  const [done, setDone] = useState(false);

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
    lga: v.lga.trim() || "LGA",
    status: (v.status || "Not started") as CampaignStatus,
    category: (v.category || "Petition") as Category,
    budget: v.hasBudget && v.budget ? Number(v.budget) : undefined,
    spent: v.hasBudget && v.spent ? Number(v.spent) : undefined,
    cover: photo ?? undefined,
    likes: 0,
    followers: 0,
    comments: [],
  };

  const submit = () => {
    const e = check(v);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document
        .querySelector(`[data-field="${first}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setDone(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
            “{preview.title}” is now on Follow The Money. Share it so people in{" "}
            {preview.state} can start tracking with you.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link
              href="/campaigns"
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-[0.8125rem] font-semibold text-white hover:bg-primary-hover"
            >
              See campaigns
            </Link>
            <button
              type="button"
              onClick={() => {
                setV(EMPTY);
                setPhoto(null);
                setDone(false);
              }}
              className="inline-flex h-10 items-center rounded-full px-5 text-[0.8125rem] font-semibold text-foreground/70 hover:bg-(--hover)"
            >
              Start another
            </button>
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
          submit();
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
                options={CATEGORIES}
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
                options={STATES}
                placeholder="Choose a state"
                value={v.state}
                onChange={(x) => put("state", x)}
                error={errors.state}
              />
            </div>
            <div data-field="lga">
              <Input
                label="LGA"
                required
                placeholder="e.g. Anka"
                value={v.lga}
                onChange={(e) => put("lga", e.target.value)}
                error={errors.lga}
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
            onChange={(p) => setPhoto(p?.url ?? null)}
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
                  value={v.budget}
                  onChange={(x) => put("budget", x)}
                  error={errors.budget}
                />
              </div>
              <div data-field="spent">
                <MoneyField
                  label="Amount spent (if known)"
                  value={v.spent}
                  onChange={(x) => put("spent", x)}
                  error={errors.spent}
                />
              </div>
            </div>
          )}
        </FormSection>

        <FormActions cancelHref="/campaigns" submit="Publish campaign" />
      </form>
    </PageGrid>
  );
}
