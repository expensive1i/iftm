"use client";

import { useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { CampaignRows } from "@/components/dashboard/campaign-row";
import { FollowButton } from "@/components/dashboard/follow-button";
import { ButtonLink } from "@/components/dashboard/kit/button";
import { NotHere } from "@/components/dashboard/not-here";
import { PostList } from "@/components/dashboard/post-list";
import {
  PhotoGrid,
  photosOf,
  ProfileLinks,
  ProfileStats,
} from "@/components/dashboard/profile-bits";
import { Empty, PageGrid, Panel, Tabs } from "@/components/dashboard/ui";
import { NearMeIcon } from "@/components/icons";
import { useCampaigns } from "@/hooks/use-campaigns";
import { mapOne, useOne } from "@/hooks/use-one";
import { usePosts } from "@/hooks/use-posts";
import { call, getUser, type UserProfile } from "@/lib/api";
import { useMe } from "@/lib/dashboard/me-store";
import { joinedOn, short, socialLinks, toPerson } from "@/lib/people/live";

const toProfile = (u: UserProfile) => ({
  person: toPerson(u),
  bio: u.about_me?.trim() ?? "",
  links: socialLinks(u),
  joined: joinedOn(u.created_at),
  posts: u.posts_count,
  campaigns: u.campaigns_count,
  followers: u.followers_count ?? 0,
  following: u.followings_count ?? 0,
});

const load = async (id: string) =>
  mapOne(await call(getUser({ path: { user: id } })), toProfile);

/** Someone else's profile: who they are, Follow, their posts and photos. */
export function PersonPage({ id }: { id: string }) {
  const me = useMe().person.id;
  const found = useOne(load, id);
  const [tab, setTab] = useState<"posts" | "photos">("posts");
  const person = found.item?.person;
  const posts = usePosts(person ? { user_id: person.id, per_page: 10 } : null);
  const campaigns = useCampaigns(
    person && found.item?.campaigns
      ? { user_id: person.id, per_page: 4 }
      : null,
  ).list;

  if (!found.item || !person)
    return (
      <NotHere
        what="person"
        found={found}
        back={{ href: "/feed", label: "Go to the feed" }}
      />
    );
  const p = found.item;
  const tabs = [
    { key: "posts", label: "Posts", count: p.posts },
    { key: "photos", label: "Photos" },
  ] as const;
  const follow = (
    <FollowButton
      big
      person={person}
      // The follower count here changes to match.
      onChange={(on) =>
        found.change((x) => ({
          ...x,
          followers: Math.max(0, x.followers + (on ? 1 : -1)),
        }))
      }
    />
  );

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
      <section className="rounded-md bg-(--card)">
        <div className="px-4 pt-5 pb-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Avatar person={person} size="xl" className="size-16 sm:size-20" />
            <div className="min-w-0 flex-1">
              <h1 className="text-lg/snug font-semibold [overflow-wrap:anywhere] text-foreground">
                <Name person={person} />
              </h1>
              <p className="text-[0.8125rem] [overflow-wrap:anywhere] text-muted">
                @{person.handle} · {person.role}
              </p>
            </div>
            {person.id === me && (
              <ButtonLink href="/profile" variant="outline" size="md">
                Your profile
              </ButtonLink>
            )}
          </div>
          {p.bio && (
            <p className="mt-3 max-w-2xl text-sm/6 [overflow-wrap:anywhere] whitespace-pre-line text-foreground/80">
              {p.bio}
            </p>
          )}
          <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            {person.place && (
              <span className="inline-flex items-center gap-1">
                <NearMeIcon className="size-3.5" />
                {person.place}
              </span>
            )}
            {p.joined && <span>{p.joined}</span>}
          </p>
          <ProfileLinks links={p.links} className="mt-2" />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <ProfileStats
              id={person.id}
              stats={[
                { label: "Posts", value: short(p.posts) },
                { label: "Followers", value: short(p.followers) },
                { label: "Following", value: short(p.following) },
              ]}
            />
            {person.id !== me && (
              <div className="flex items-center gap-2">
                <ButtonLink
                  href={`/messages?with=${person.id}`}
                  variant="outline"
                  size="md"
                  className="text-[0.8125rem]"
                >
                  Message
                </ButtonLink>
                {follow}
              </div>
            )}
          </div>
        </div>
        <div className="border-t border-(--line) px-4 py-2">
          <Tabs label="Profile" tabs={tabs} value={tab} onChange={setTab} />
        </div>
      </section>

      {tab === "posts" ? (
        <PostList
          posts={posts}
          empty={<Empty title={`${person.name} hasn’t posted yet`} />}
        />
      ) : (
        <PhotoGrid photos={photosOf(posts.list)} loading={posts.loading} />
      )}
    </PageGrid>
  );
}
