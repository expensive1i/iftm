"use client";

import Image from "next/image";
import { useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { Composer } from "@/components/dashboard/composer";
import { GroupPhoto, JoinButton } from "@/components/dashboard/group-bits";
import { Button } from "@/components/dashboard/kit/button";
import { NotHere } from "@/components/dashboard/not-here";
import { PeopleList } from "@/components/dashboard/people-list";
import { PersonLink } from "@/components/dashboard/person-link";
import { PostList } from "@/components/dashboard/post-list";
import { useToast } from "@/components/dashboard/toast";
import { Empty, PageGrid, Panel, Tabs } from "@/components/dashboard/ui";
import { LockIcon } from "@/components/icons";
import { mapOne, useOne } from "@/hooks/use-one";
import { usePages, type Pages } from "@/hooks/use-pages";
import { usePosts } from "@/hooks/use-posts";
import {
  call,
  getGroup,
  handleJoinRequest,
  listGroupJoinRequests,
  type GroupJoinRequest,
} from "@/lib/api";
import { membersOf, toGroup, type LiveGroup } from "@/lib/groups/live";
import { toPersonLite } from "@/lib/people/live";

const load = async (id: string) =>
  mapOne(await call(getGroup({ path: { id } })), toGroup);

/*
 * One group: its cover, what it's for and Join; then its posts (members can
 * add one), its members and, for whoever runs it, the people asking to
 * join. A private group's posts are for members.
 */
export function GroupPage({ id }: { id: string }) {
  const found = useOne(load, id);
  if (!found.item)
    return (
      <NotHere
        what="group"
        found={found}
        back={{ href: "/groups", label: "See all groups" }}
      />
    );
  // Joining changes what you may see, so the group is read again.
  return <Open group={found.item} again={found.again} />;
}

type Tab = "posts" | "members" | "requests";

function Open({ group: g, again }: { group: LiveGroup; again: () => void }) {
  const [tab, setTab] = useState<Tab>("posts");
  const closed = g.private && !g.member && !g.runs;
  const posts = usePosts(closed ? null : { group_id: g.id, per_page: 10 });
  const requests = usePages(loadRequests, g.runs ? { id: g.id } : null);
  const [toast, notify] = useToast();

  const tabs = [
    { key: "posts" as const, label: "Posts" },
    { key: "members" as const, label: "Members", count: g.members },
    ...(g.runs
      ? [
          {
            key: "requests" as const,
            label: "Requests",
            count: requests.list.length,
          },
        ]
      : []),
  ];

  return (
    <PageGrid>
      <section className="overflow-hidden rounded-[7px] bg-(--card)">
        {g.cover && (
          <div className="relative h-32 bg-(--subtle) sm:h-44">
            <Image
              src={g.cover}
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
            <GroupPhoto group={g} className="size-14 text-base" />
            <div className="min-w-0 flex-1 basis-40">
              <h1 className="text-lg/snug font-semibold [overflow-wrap:anywhere] text-foreground">
                {g.name}
              </h1>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-1 text-xs text-muted">
                {g.private && <LockIcon className="size-3" />}
                {[
                  g.private ? "Private group" : "Public group",
                  membersOf(g.members),
                  g.category,
                  g.place,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <JoinButton group={g} onChange={again} />
          </div>
          <p className="mt-4 max-w-3xl text-sm/6 [overflow-wrap:anywhere] whitespace-pre-line text-foreground/80">
            {g.about}
          </p>
          <p className="mt-3 flex items-center gap-2 text-xs text-muted">
            <Avatar person={g.admin} size="xs" />
            <span>
              Run by{" "}
              <PersonLink
                person={g.admin}
                className="font-semibold text-foreground hover:underline"
              >
                {g.admin.name}
              </PersonLink>
            </span>
          </p>
        </div>
        <div className="border-t border-(--line) px-3 py-2">
          <Tabs label="Group" tabs={tabs} value={tab} onChange={setTab} />
        </div>
      </section>

      {tab === "posts" &&
        (closed ? (
          <Empty title="Posts are for members">
            Ask to join to read and write in this group.
          </Empty>
        ) : (
          <div className="mx-auto w-full max-w-[45rem] space-y-3">
            {g.member && (
              <Composer
                group={{ id: g.id, name: g.name }}
                onPosted={(post) => {
                  posts.add(post);
                  notify("Posted");
                }}
              />
            )}
            <PostList
              posts={posts}
              empty={
                <Empty title="No posts yet">
                  {g.member
                    ? "Write the first one."
                    : "Join the group to write the first one."}
                </Empty>
              }
            />
          </div>
        ))}
      {tab === "members" && (
        <Panel className="px-5 py-2">
          <PeopleList
            // Read again when someone comes in or leaves.
            key={g.members}
            query={{ by: "members", id: g.id, per_page: 20 }}
            empty="No members to show."
          />
        </Panel>
      )}
      {tab === "requests" && g.runs && (
        <Requests
          requests={requests}
          onAnswered={(accepted, name) => {
            notify(accepted ? `${name} is in` : "Request declined");
            if (accepted) again();
          }}
          onProblem={notify}
        />
      )}
      {toast}
    </PageGrid>
  );
}

const loadRequests = async ({ id }: { id: number; page?: number }) => {
  const r = await call(
    listGroupJoinRequests({ path: { id } }),
    "We couldn’t load the requests.",
  );
  // This one comes all at once, without pages.
  return r.ok
    ? {
        ...r,
        body: { data: r.body.data, meta: { total: r.body.data.length } },
      }
    : r;
};

/** People asking to join, with Accept and Decline. */
function Requests({
  requests,
  onAnswered,
  onProblem,
}: {
  requests: Pages<GroupJoinRequest>;
  onAnswered: (accepted: boolean, name: string) => void;
  onProblem: (message: string) => void;
}) {
  const [busy, setBusy] = useState<number>();
  const answer = async (
    requestId: number,
    action: "accept" | "decline",
    name: string,
  ) => {
    setBusy(requestId);
    const r = await call(
      handleJoinRequest({ path: { requestId }, body: { action } }),
      "We couldn’t save that. Please try again.",
    );
    setBusy(undefined);
    if (!r.ok) return onProblem(r.message);
    requests.remove(requestId);
    onAnswered(action === "accept", name);
  };

  if (!requests.list.length)
    return (
      <Empty
        title={
          requests.problem ??
          (requests.loading ? "Loading…" : "Nobody is waiting to join")
        }
      />
    );
  return (
    <Panel className="px-5 py-2">
      <ul className="divide-y divide-(--line)">
        {requests.list.map((q) => {
          const who = toPersonLite(q.user);
          return (
            <li
              key={q.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5"
            >
              <PersonLink
                person={who}
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                <Avatar person={who} size="md" />
                <span className="min-w-0">
                  <Name
                    person={who}
                    className="block truncate text-sm font-semibold text-foreground"
                  />
                  <span className="block text-xs text-muted">
                    Asked {q.human_created_at}
                  </span>
                </span>
              </PersonLink>
              <span className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy === q.id}
                  onClick={() => void answer(q.id, "decline", who.name)}
                >
                  Decline
                </Button>
                <Button
                  size="sm"
                  disabled={busy === q.id}
                  onClick={() => void answer(q.id, "accept", who.name)}
                >
                  Accept
                </Button>
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
