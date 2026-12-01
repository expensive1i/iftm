"use client";

import Link from "next/link";
import { useState } from "react";

import {
  FormSection,
  PhotoDrop,
  Switch,
} from "@/components/dashboard/form-bits";
import { GroupCard } from "@/components/dashboard/groups-page";
import { PageGrid, PageIntro, Panel } from "@/components/dashboard/ui";
import { CheckCircleIcon, ChevronRightIcon } from "@/components/icons";
import {
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/text-field";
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
        <Panel className="mx-auto max-w-xl py-14 text-center">
          <CheckCircleIcon active className="mx-auto size-14 text-primary" />
          <h1 className="mt-4 font-display text-2xl font-bold text-foreground">
            Your group is ready
          </h1>
          <p className="mt-2 text-sm text-muted">
            Invite people in {preview.state} to join “{preview.name}” and start
            tracking together.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link
              href="/groups"
              className="inline-flex h-10 items-center rounded-[7px] bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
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
              className="inline-flex h-10 items-center rounded-[7px] px-5 text-sm font-semibold text-primary hover:bg-(--tint)"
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
      aside={
        <div>
          <p className="mb-2 px-1 text-xs font-semibold text-muted">Preview</p>
          <div inert className="pointer-events-none">
            <GroupCard key={String(v.private)} group={preview} />
          </div>
        </div>
      }
    >
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1 text-sm text-muted"
      >
        <Link href="/groups" className="hover:text-foreground">
          Groups
        </Link>
        <ChevronRightIcon className="size-4" />
        <span className="text-foreground">Create group</span>
      </nav>
      <PageIntro
        title="Create group"
        description="Bring people together to track projects in your state or field."
      />

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="space-y-5"
      >
        <FormSection step={1} title="About the group">
          <div data-field="name">
            <TextField
              label="Group name"
              required
              value={v.name}
              onChange={(e) => put("name", e.target.value)}
              error={errors.name}
              maxLength={60}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div data-field="state">
              <SelectField
                label="State"
                required
                options={STATES.map((s) => ({ value: s, label: s }))}
                placeholderOption="Choose a state"
                value={v.state}
                onValueChange={(x) => put("state", x)}
                error={errors.state}
              />
            </div>
            <div data-field="lga">
              <TextField
                label="LGA (optional)"
                value={v.lga}
                onChange={(e) => put("lga", e.target.value)}
              />
            </div>
            <div data-field="topic">
              <SelectField
                label="Topic"
                required
                options={TOPICS.map((t) => ({ value: t, label: t }))}
                placeholderOption="Choose a topic"
                value={v.topic}
                onValueChange={(x) => put("topic", x)}
                error={errors.topic}
              />
            </div>
          </div>
          <div data-field="about">
            <TextAreaField
              label="Description"
              required
              rows={4}
              value={v.about}
              onChange={(e) => put("about", e.target.value)}
              error={errors.about}
            />
          </div>
        </FormSection>

        <FormSection
          step={2}
          title="Look"
          description="A cover photo and a logo help people recognise the group."
        >
          <PhotoDrop
            label="Cover photo"
            hint="Wide photos work best. JPG or PNG."
            onChange={(p) => setCover(p?.url ?? null)}
          />
          <PhotoDrop label="Logo" shape="square" onChange={() => {}} />
        </FormSection>

        <FormSection step={3} title="Who can join">
          <Switch
            label="Private group"
            description="People ask to join and you approve them. Posts are only seen by members."
            checked={v.private}
            onChange={(on) => put("private", on)}
          />
        </FormSection>

        <div className="flex items-center justify-end gap-2">
          <Link
            href="/groups"
            className="inline-flex h-11 items-center rounded-[7px] px-5 text-sm font-semibold text-foreground/70 hover:bg-(--hover)"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="inline-flex h-11 items-center rounded-[7px] bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Create group
          </button>
        </div>
      </form>
    </PageGrid>
  );
}
