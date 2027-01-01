"use client";

import Image from "next/image";
import { useState } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import { CampaignRows } from "@/components/dashboard/campaign-row";
import { Area, Input } from "@/components/dashboard/form-bits";
import { Button } from "@/components/dashboard/kit/button";
import { Sheet } from "@/components/dashboard/kit/sheet";
import { NotHere } from "@/components/dashboard/not-here";
import {
  OrgCounts,
  OrgFollow,
  OrgMark,
} from "@/components/dashboard/organizations-page";
import { PeopleList } from "@/components/dashboard/people-list";
import { PersonLink } from "@/components/dashboard/person-link";
import { PostList } from "@/components/dashboard/post-list";
import { useToast } from "@/components/dashboard/toast";
import { Empty, PageGrid, Panel, Tabs } from "@/components/dashboard/ui";
import { EditIcon, GlobeIcon, LinkIcon, NearMeIcon } from "@/components/icons";
import { useCampaigns } from "@/hooks/use-campaigns";
import { mapOne, useOne } from "@/hooks/use-one";
import { usePosts } from "@/hooks/use-posts";
import { call, getOrganization, updateOrganization } from "@/lib/api";
import { toOrg, type LiveOrg } from "@/lib/organizations/live";

const load = async (id: string) =>
  mapOne(await call(getOrganization({ path: { id } })), toOrg);

/*
 * One organization: its cover and logo, what it does, how to reach it and
 * Follow; then the posts of the account that runs it and its followers,
 * with its campaigns at the side. Whoever runs it can change the details.
 */
export function OrganizationPage({ id }: { id: string }) {
  const found = useOne(load, id);
  const [tab, setTab] = useState<"posts" | "followers">("posts");
  const [editing, setEditing] = useState(false);
  const [toast, notify] = useToast();
  const o = found.item;
  const owner = o?.owner?.id;
  const posts = usePosts(owner ? { user_id: owner, per_page: 10 } : null);
  const campaigns = useCampaigns(
    owner && o?.campaigns ? { user_id: owner, per_page: 5 } : null,
  ).list;

  if (!o)
    return (
      <NotHere
        what="organization"
        found={found}
        back={{ href: "/organizations", label: "See all organizations" }}
      />
    );

  const tabs = [
    { key: "posts" as const, label: "Posts", count: o.posts },
    { key: "followers" as const, label: "Followers", count: o.followers },
  ];
  const site = o.video && /^https?:\/\//.test(o.video) ? o.video : "";

  return (
    <PageGrid
      aside={
        campaigns.length > 0 && (
          <Panel className="p-4">
            <h2 className="text-sm font-semibold text-foreground">Campaigns</h2>
            <CampaignRows campaigns={campaigns} note={(c) => c.status} />
          </Panel>
        )
      }
    >
      <section className="overflow-hidden rounded-[7px] bg-(--card)">
        {o.cover && (
          <div className="relative h-32 bg-(--subtle) sm:h-44">
            <Image
              src={o.cover}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 60rem, 100vw"
              className="object-cover"
            />
          </div>
        )}
        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <OrgMark org={o} size="xl" />
            <div className="min-w-0 flex-1 basis-40">
              <h1 className="text-lg/snug font-semibold [overflow-wrap:anywhere] text-foreground">
                {o.name}
              </h1>
              <p className="mt-0.5 text-xs text-muted">
                {[o.type, o.place].filter(Boolean).join(" · ")}
              </p>
            </div>
            {o.mine ? (
              <Button
                variant="outline"
                size="md"
                onClick={() => setEditing(true)}
              >
                <EditIcon className="size-4" />
                Edit details
              </Button>
            ) : (
              <OrgFollow
                org={o}
                big
                onChange={(on) =>
                  found.change((x) => ({
                    ...x,
                    followed: on,
                    followers: Math.max(0, x.followers + (on ? 1 : -1)),
                  }))
                }
              />
            )}
          </div>
          {o.about && (
            <p className="mt-4 max-w-3xl text-sm/6 [overflow-wrap:anywhere] whitespace-pre-line text-foreground/80">
              {o.about}
            </p>
          )}
          {/* How to reach them */}
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
            {o.address && (
              <span className="inline-flex items-center gap-1">
                <NearMeIcon className="size-3.5" />
                {o.address}
              </span>
            )}
            {o.email && (
              <a
                href={`mailto:${o.email}`}
                className="inline-flex items-center gap-1 hover:text-foreground hover:underline"
              >
                <LinkIcon className="size-3.5" />
                {o.email}
              </a>
            )}
            {o.phone && (
              <a
                href={`tel:${o.phone.replace(/\s/g, "")}`}
                className="hover:text-foreground hover:underline"
              >
                {o.phone}
              </a>
            )}
            {site && (
              <a
                href={site}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-foreground hover:underline"
              >
                <GlobeIcon className="size-3.5" />
                Video
              </a>
            )}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <OrgCounts org={o} />
            {o.owner && (
              <p className="ml-auto flex items-center gap-2 text-xs text-muted">
                <Avatar person={o.owner} size="xs" />
                <span>
                  Run by{" "}
                  <PersonLink
                    person={o.owner}
                    className="font-semibold text-foreground hover:underline"
                  >
                    {o.owner.name}
                  </PersonLink>
                </span>
              </p>
            )}
          </div>
        </div>
        <div className="border-t border-(--line) px-3 py-2">
          <Tabs
            label="Organization"
            tabs={tabs}
            value={tab}
            onChange={setTab}
          />
        </div>
      </section>

      {tab === "posts" ? (
        <div className="mx-auto w-full max-w-[45rem] space-y-3">
          <PostList
            posts={posts}
            empty={<Empty title={`${o.name} hasn’t posted yet`} />}
          />
        </div>
      ) : (
        <Panel className="px-5 py-2">
          <PeopleList
            // Read again when you follow or stop.
            key={o.followers}
            query={{ by: "org-followers", id: o.id, per_page: 20 }}
            empty="No followers yet."
          />
        </Panel>
      )}

      {o.mine && (
        <EditOrg
          org={o}
          open={editing}
          onClose={() => setEditing(false)}
          onSaved={(next) => {
            found.change(() => next);
            setEditing(false);
            notify("Details saved");
          }}
        />
      )}
      {toast}
    </PageGrid>
  );
}

const FIELDS = ["name", "about", "email", "phone", "address", "video"] as const;
type Draft = Record<(typeof FIELDS)[number], string>;
const API_NAME: Record<keyof Draft, string> = {
  name: "name",
  about: "about",
  email: "email",
  phone: "phone",
  address: "address",
  video: "video_url",
};

/** Change an organization's details (for whoever runs it). */
function EditOrg({
  org,
  open,
  onClose,
  onSaved,
}: {
  org: LiveOrg;
  open: boolean;
  onClose: () => void;
  onSaved: (org: LiveOrg) => void;
}) {
  const start = (): Draft => ({
    name: org.name,
    about: org.about,
    email: org.email,
    phone: org.phone,
    address: org.address,
    video: org.video,
  });
  const [draft, setDraft] = useState(start);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Draft) => (v: string) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const save = async () => {
    if (busy) return;
    setBusy(true);
    setProblem("");
    // Only what changed is sent.
    const now = start();
    const body = Object.fromEntries(
      FIELDS.filter((k) => draft[k].trim() !== now[k]).map((k) => [
        API_NAME[k],
        draft[k].trim(),
      ]),
    );
    if (!Object.keys(body).length) {
      setBusy(false);
      onClose();
      return;
    }
    const r = await call(
      updateOrganization({ path: { id: org.id }, body }),
      "We couldn’t save the details. Please try again.",
    );
    setBusy(false);
    if (!r.ok) {
      // The API's names back to the boxes here.
      const back = Object.fromEntries(
        Object.entries(r.fields).map(([k, m]) => [
          FIELDS.find((f) => API_NAME[f] === k) ?? k,
          m,
        ]),
      );
      setErrors(back);
      if (!Object.keys(back).length) setProblem(r.message);
      return;
    }
    setErrors({});
    onSaved(toOrg(r.body.data));
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      label="Edit organization"
      className="sm:w-[34rem]"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className="border-b border-(--line) px-5 py-4">
        <h2 className="text-base font-semibold text-foreground">
          Edit details
        </h2>
      </div>
      <div className="max-h-[65dvh] space-y-4 overflow-y-auto px-5 py-4">
        <Input
          label="Name"
          required
          maxLength={150}
          value={draft.name}
          onChange={(e) => set("name")(e.target.value)}
          error={errors.name}
        />
        <Area
          label="What you do"
          rows={4}
          maxLength={2000}
          counter
          value={draft.about}
          onChange={(e) => set("about")(e.target.value)}
          error={errors.about}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Email"
            type="email"
            value={draft.email}
            onChange={(e) => set("email")(e.target.value)}
            error={errors.email}
          />
          <Input
            label="Phone"
            type="tel"
            value={draft.phone}
            onChange={(e) => set("phone")(e.target.value)}
            error={errors.phone}
          />
        </div>
        <Input
          label="Address"
          value={draft.address}
          onChange={(e) => set("address")(e.target.value)}
          error={errors.address}
        />
        <Input
          label="Video link"
          type="url"
          placeholder="https://"
          hint="A YouTube or other video about your work."
          value={draft.video}
          onChange={(e) => set("video")(e.target.value)}
          error={errors.video}
        />
        {problem && <p className="text-sm text-primary">{problem}</p>}
      </div>
      <div className="flex justify-end gap-2 border-t border-(--line) px-5 py-3">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy || !draft.name.trim()}>
          {busy ? "Saving…" : "Save"}
        </Button>
      </div>
    </Sheet>
  );
}
