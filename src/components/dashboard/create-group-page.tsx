"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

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
import { Button, ButtonLink } from "@/components/dashboard/kit/button";
import { PageGrid, PageIntro, Panel } from "@/components/dashboard/ui";
import { CheckCircleIcon, ChevronRightIcon } from "@/components/icons";
import { call, createGroup, listCategories } from "@/lib/api";
import { useMe } from "@/lib/dashboard/me-store";
import type { LiveGroup } from "@/lib/groups/live";
import { refreshMyGroups } from "@/lib/groups/mine";

/*
 * Create a group: its name, what it's for, a topic (when the platform has
 * topics to choose from), a cover photo and a logo, and whether it is
 * private (people ask to join). On the side, a live preview of the card.
 */
type Values = { name: string; topic: string; about: string; private: boolean };
const EMPTY: Values = { name: "", topic: "", about: "", private: false };
type Errors = Partial<Record<keyof Values, string>>;
type Photo = { file: File; url: string } | null;

/** The API's names for our fields, to show its messages in place. */
const FIELDS: Record<string, keyof Values> = {
  name: "name",
  about: "about",
  category_id: "topic",
};

export function CreateGroupPage() {
  const me = useMe().person;
  const [v, setV] = useState<Values>(EMPTY);
  const [cover, setCover] = useState<Photo>(null);
  const [logo, setLogo] = useState<Photo>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  // Stops a double click creating it twice, before `busy` is even drawn.
  const sending = useRef(false);
  const [done, setDone] = useState<{ id: number; name: string } | null>(null);

  const [topics, setTopics] = useState<{ id: number; name: string }[]>();
  useEffect(() => {
    if (topics) return;
    let live = true;
    void call(listCategories({ query: { type: "group" } })).then((r) => {
      if (live && r.ok)
        setTopics(r.body.data.map((c) => ({ id: c.id, name: c.name.trim() })));
    });
    return () => {
      live = false;
    };
  }, [topics]);
  // Only "Not Specified" so far: nothing to choose, so don't ask.
  const choose = (topics?.length ?? 0) > 1;

  // Once it's made and you leave this page (or start another), the form
  // begins again empty.
  useEffect(() => {
    if (!done) return;
    return () => {
      setV(EMPTY);
      setCover(null);
      setLogo(null);
      setDone(null);
    };
  }, [done]);

  const put = <K extends keyof Values>(k: K, x: Values[K]) => {
    setV((s) => ({ ...s, [k]: x }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const preview: LiveGroup = {
    id: 0,
    name: v.name.trim() || "Your group's name",
    about: v.about.trim() || "What the group tracks and who should join.",
    private: v.private,
    photo: logo?.url ?? cover?.url,
    category: v.topic,
    place: "",
    members: 1,
    posts: 0,
    admin: me,
    member: true,
    runs: true,
    owner: true,
    asked: false,
  };

  const show = (e: Errors) => {
    setErrors(e);
    document
      .querySelector(`[data-field="${Object.keys(e)[0]}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const submit = async () => {
    if (sending.current) return;
    const e: Errors = {};
    if (v.name.trim().length < 3) e.name = "Give the group a name.";
    if (choose && !v.topic) e.topic = "Choose what the group is about.";
    if (v.about.trim().length < 20)
      e.about = "Describe the group in a sentence or two.";
    setProblem(undefined);
    show(e);
    if (Object.keys(e).length) return;
    const topic = choose
      ? topics?.find((t) => t.name === v.topic)
      : topics?.[0];
    if (!topic)
      return setProblem("We can’t connect right now. Please try again.");

    sending.current = true;
    setBusy(true);
    const r = await call(
      createGroup({
        body: {
          name: v.name.trim(),
          about: v.about.trim(),
          privacy: v.private ? "private" : "public",
          category_id: topic.id,
          logo: logo?.file,
          cover_image: cover?.file,
        },
      }),
    );
    if (r.ok) {
      void refreshMyGroups();
      setDone({ id: r.body.data.id, name: r.body.data.name });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      const named = Object.entries(r.fields).flatMap(([k, m]) =>
        FIELDS[k] ? [[FIELDS[k], m]] : [],
      );
      if (named.length) show(Object.fromEntries(named));
      setProblem(
        r.status === 413
          ? "Those photos are too large. Try smaller ones."
          : r.status === 0 || r.status >= 500
            ? // It may have gone through before the connection dropped.
              "We didn’t get an answer. Check “My groups” before you try again, in case it was created."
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
            Your group is ready
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Share “{done.name}” so people can join and start tracking together.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <ButtonLink href={`/groups/${done.id}`}>Open your group</ButtonLink>
            <Button variant="ghost" onClick={() => setDone(null)}>
              Create another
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
            <GroupCard group={preview} />
          </div>
        </div>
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
        <FormSection step={1} title="About the group">
          <div data-field="name">
            <Input
              label="Group name"
              required
              placeholder="e.g. Niger State Trackers"
              value={v.name}
              onChange={(e) => put("name", e.target.value)}
              error={errors.name}
              maxLength={150}
              counter
            />
          </div>
          {choose && (
            <div data-field="topic">
              <Choice
                label="Topic"
                required
                options={topics!.map((t) => t.name)}
                placeholder="Choose a topic"
                value={v.topic}
                onChange={(x) => put("topic", x)}
                error={errors.topic}
              />
            </div>
          )}
          <div data-field="about">
            <Area
              label="Description"
              required
              rows={4}
              placeholder="What the group tracks, and who should join."
              value={v.about}
              onChange={(e) => put("about", e.target.value)}
              error={errors.about}
              maxLength={1000}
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
              onChange={setCover}
            />
            <div className="w-28 sm:w-auto">
              <PhotoDrop label="Logo" shape="square" onChange={setLogo} />
            </div>
          </div>
        </FormSection>

        <FormSection step={3} title="Who can join">
          <Switch
            label="Private group"
            description="People ask to join, and you say yes or no."
            checked={v.private}
            onChange={(on) => put("private", on)}
          />
        </FormSection>

        {problem && (
          <p role="alert" className="text-[0.8125rem] text-primary">
            {problem}
          </p>
        )}
        <FormActions cancelHref="/groups" submit="Create group" busy={busy} />
      </form>
    </PageGrid>
  );
}
