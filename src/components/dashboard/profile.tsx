"use client";

import {
  Calendar03Icon,
  GridViewIcon,
  LeftToRightListBulletIcon,
  Location01Icon,
  Megaphone01Icon,
  Message01Icon,
} from "@hugeicons/core-free-icons";
import Image from "next/image";
import { useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { FollowButton } from "@/components/dashboard/follow-button";
import { Icon } from "@/components/dashboard/icon";
import { PostCard } from "@/components/dashboard/post-card";
import { posts, profile } from "@/lib/dashboard/sample";
import { cn } from "@/lib/utils";

/*
 * A tracker's profile, as plain white panels on the soft page: a soft pink
 * cover with the corner gear, the avatar in a red ring over it, name,
 * handle and role, bio, the three counts, Follow and Message; then a soft
 * segmented control for their field photos (a grid with one big tile) or
 * their reports. On the side: about, and the campaigns they follow.
 */
const TABS = [
  { key: "photos", label: "Field photos", icon: GridViewIcon },
  { key: "posts", label: "Reports", icon: LeftToRightListBulletIcon },
] as const;

export function Profile() {
  const { person, bio, stats, campaigns, joined, photos } = profile;
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("photos");
  const own = posts.filter((p) => p.author.handle === person.handle);

  return (
    <div className="mx-auto grid max-w-[var(--page-max,72rem)] grid-cols-[minmax(0,1fr)_20rem] gap-6 px-8 pt-2 pb-10 transition-[max-width] duration-300">
      <div className="min-w-0 space-y-5">
        {/* Header */}
        <section className="overflow-hidden rounded-[7px] border border-(--line) bg-(--card)">
          <div className="relative h-44 overflow-hidden bg-(--tint)">
            <div className="absolute -right-16 -bottom-28 size-80 rounded-full bg-(--tint-strong)/40" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/corner-gear.svg"
              alt=""
              aria-hidden
              className="absolute top-0 right-0 size-44 -rotate-90 opacity-70"
            />
          </div>
          <div className="px-8 pb-8">
            <div className="relative -mt-14 flex items-end justify-between gap-4">
              <Avatar
                person={person}
                size="xl"
                ring
                className="ring-4 ring-offset-4"
              />
              <div className="flex min-w-[17rem] gap-2">
                <FollowButton big />
                <button
                  type="button"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[7px] bg-(--hover) text-sm font-semibold text-foreground transition-colors hover:bg-(--hover)"
                >
                  <Icon icon={Message01Icon} className="size-[1.125rem]" />
                  Message
                </button>
              </div>
            </div>

            <h1 className="mt-5 [font-family:Cambria,Georgia,serif] text-3xl font-medium text-foreground">
              <Name person={person} />
            </h1>
            <p className="mt-1 text-sm text-muted">
              @{person.handle} · {person.role}
            </p>
            <p className="mt-3 max-w-xl text-[0.9375rem]/7 text-foreground/75">
              {bio}
            </p>

            <dl className="mt-6 flex gap-3">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="min-w-28 rounded-[7px] bg-(--hover) px-5 py-3"
                >
                  <dd className="[font-family:Cambria,Georgia,serif] text-2xl font-semibold text-foreground">
                    {s.value}
                  </dd>
                  <dt className="text-xs text-muted">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Profile"
          className="inline-flex rounded-full bg-(--hover) p-1"
        >
          {TABS.map(({ key, label, icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
                tab === key
                  ? "bg-(--card) text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.08)]"
                  : "text-foreground/60 hover:text-foreground",
              )}
            >
              <Icon icon={icon} className="size-4" />
              {label}
            </button>
          ))}
        </div>

        {tab === "photos" ? (
          <ul className="ftm-rise grid grid-cols-3 gap-2">
            {photos.map((src, k) => (
              <li
                key={src}
                className={cn(
                  "relative overflow-hidden rounded-[7px] bg-(--hover)",
                  k === 0 ? "row-span-2" : "aspect-square",
                )}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 260px, 22vw"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="ftm-rise space-y-5">
            {own.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        )}
      </div>

      {/* Side */}
      <aside className="space-y-5">
        <section className="rounded-[7px] border border-(--line) bg-(--card) p-6">
          <h2 className="text-[0.9375rem] font-semibold text-foreground">
            About
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-foreground/75">
            <li className="flex items-center gap-2.5">
              <Icon
                icon={Location01Icon}
                className="size-[1.125rem] text-primary"
              />
              {person.place}
            </li>
            <li className="flex items-center gap-2.5">
              <Icon
                icon={Calendar03Icon}
                className="size-[1.125rem] text-primary"
              />
              {joined}
            </li>
          </ul>
        </section>
        <section className="rounded-[7px] border border-(--line) bg-(--card) p-6">
          <h2 className="text-[0.9375rem] font-semibold text-foreground">
            Campaigns followed
          </h2>
          <ul className="mt-4 space-y-2">
            {campaigns.map((c) => (
              <li
                key={c}
                className="flex items-center gap-3 rounded-[7px] bg-(--hover) px-3 py-2.5 text-sm font-medium text-foreground"
              >
                <span className="grid size-8 place-items-center rounded-full bg-(--tint) text-primary">
                  <Icon icon={Megaphone01Icon} className="size-4" />
                </span>
                {c}
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}
