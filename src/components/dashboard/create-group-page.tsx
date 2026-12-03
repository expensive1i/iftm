"use client";

import Link from "next/link";
import { useState } from "react";

import {
  Area,
  Choice,
  FormActions,
  FormSection,
  Input,
  PhotoDrop,
  Switch,
} from "@/components/dashboard/form-bits";
import { GroupCard } from "@/components/dashboard/groups-page";
import { PageGrid, PageIntro, Panel } from "@/components/dashboard/ui";
import { CheckCircleIcon, ChevronRightIcon } from "@/components/icons";
import {
  CATEGORIES,
  STATES,
  type GroupDetail,
} from "@/lib/dashboard/campaigns";

/*
 * Create a group, with the same fields as the live platform: name, state,
 * LGA and topic; a cover photo and a logo; a description; and whether it
 * is private (people ask to join). On the side, a live preview of the
 * group card. Submitting checks the fields, then shows a "group created"
 * note (the API comes later).
 */
const TOPICS = ["General", ...CATEGORIES];

type Values = {
  name: string;
  state: string;
  lga: string;
  topic: string;
  about: string;
  private: boolean;
};

const EMPTY: Values = {
  name: "",
  state: "",
  lga: "",
  topic: "",
  about: "",
  private: false,
};

export function CreateGroupPage() {
  const [v, setV] = useState<Values>(EMPTY);
  const [cover, setCover] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>(
    {},
  );
  const [done, setDone] = useState(false);

  const put = <K extends keyof Values>(k: K, x: Values[K]) => {
    setV((s) => ({ ...s, [k]: x }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const preview: GroupDetail = {
    id: "preview",
    name: v.name.trim() || "Your group's name",
    members: 1,
    photo: cover ?? "",
    state: v.state || "State",
    category: (v.topic || "General") as GroupDetail["category"],
    about: v.about.trim() || "What the group tracks and who should join.",
    private: v.private,
    joined: true,
  };

  const submit = () => {
    const e: Partial<Record<keyof Values, string>> = {};
    if (v.name.trim().length < 3) e.name = "Give the group a name.";
    if (!v.state) e.state = "Choose the state.";
    if (!v.topic) e.topic = "Choose what the group is about.";
    if (v.about.trim().length < 20)
      e.about = "Describe the group in a sentence or two.";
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
            Your group is ready
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Invite people in {preview.state} to join “{preview.name}” and start
            tracking together.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link
              href="/groups"
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-[0.8125rem] font-semibold text-white hover:bg-primary-hover"
            >
              See groups
            </Link>
            <button
              type="button"
              onClick={() => {
                setV(EMPTY);
                setCover(null);
                setDone(false);
              }}
              className="inline-flex h-10 items-center rounded-full px-5 text-[0.8125rem] font-semibold text-foreground/70 hover:bg-(--hover)"
            >
              Create another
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
            <Link href="/groups" className="hover:text-foreground">
              Groups
            </Link>
            <ChevronRightIcon className="size-3.5" />
            <span className="text-foreground">Create group</span>
          </nav>
          <PageIntro
            title="Create group"
            description="Bring people together to track projects in your state or field."
          />
        </>
      }
      aside={
        <div>
          <p className="mb-2 px-1 text-xs font-semibold text-muted">Preview</p>
          <div inert className="pointer-events-none">
            <GroupCard key={String(v.private)} group={preview} />
          </div>
        </div>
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
        <FormSection step={1} title="About the group">
          <div data-field="name">
            <Input
              label="Group name"
              required
              placeholder="e.g. Niger State Trackers"
              value={v.name}
              onChange={(e) => put("name", e.target.value)}
              error={errors.name}
              maxLength={60}
              counter
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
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
                placeholder="Optional"
                value={v.lga}
                onChange={(e) => put("lga", e.target.value)}
              />
            </div>
            <div data-field="topic">
              <Choice
                label="Topic"
                required
                options={TOPICS}
                placeholder="Choose a topic"
                value={v.topic}
                onChange={(x) => put("topic", x)}
                error={errors.topic}
              />
            </div>
          </div>
          <div data-field="about">
            <Area
              label="Description"
              required
              rows={4}
              placeholder="What the group tracks, and who should join."
              value={v.about}
              onChange={(e) => put("about", e.target.value)}
              error={errors.about}
              maxLength={300}
              counter
            />
          </div>
        </FormSection>

        <FormSection
          step={2}
          title="Look"
          description="A cover photo and a logo help people recognise the group."
        >
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
            <PhotoDrop
              label="Cover photo"
              hint="Wide photos work best. JPG or PNG."
              onChange={(p) => setCover(p?.url ?? null)}
            />
            <div className="w-28 sm:w-auto">
              <PhotoDrop label="Logo" shape="square" onChange={() => {}} />
            </div>
          </div>
        </FormSection>

        <FormSection step={3} title="Who can join">
          <Switch
            label="Private group"
            description="People ask to join and you approve them. Posts are only seen by members."
            checked={v.private}
            onChange={(on) => put("private", on)}
          />
        </FormSection>

        <FormActions cancelHref="/groups" submit="Create group" />
      </form>
    </PageGrid>
  );
}
