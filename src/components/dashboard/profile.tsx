"use client";

import Image from "next/image";
import { useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { PostCard } from "@/components/dashboard/post-card";
import { Empty, PageGrid, Tabs } from "@/components/dashboard/ui";
import { posts, profile } from "@/lib/dashboard/sample";

/*
 * Your profile, kept calm: one header card with your photo, name, a single
 * line of details (handle, role, place, joined), the bio, the counts as
 * plain text, and Edit profile; the Reports / Field photos tabs sit at the
 * bottom of that card. Below: your reports, or your field photos as an
 * even grid.
 */
export function Profile() {
  const { person, bio, stats, joined, photos } = profile;
  const [tab, setTab] = useState<"posts" | "photos">("posts");
  const own = posts.filter((p) => p.author.handle === person.handle);

  const tabs = [
    { key: "posts", label: "Reports", count: own.length },
    { key: "photos", label: "Field photos", count: photos.length },
  ] as const;

  return (
    <PageGrid>
      <section className="rounded-[7px] bg-(--card) p-5 sm:p-6">
        <div className="flex flex-wrap items-start gap-5">
          <Avatar person={person} size="xl" className="size-20" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-xl font-semibold text-foreground">
                  <Name person={person} />
                </h1>
                <p className="mt-0.5 text-[0.8125rem] text-muted">
                  @{person.handle} · {person.role} · {person.place} · {joined}
                </p>
              </div>
              <button
                type="button"
                className="h-9 shrink-0 rounded-[7px] bg-(--hover) px-4 text-[0.8125rem] font-semibold text-foreground transition-colors hover:bg-(--subtle)"
              >
                Edit profile
              </button>
            </div>
            <p className="mt-3 max-w-2xl text-sm/6 text-foreground/75">{bio}</p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-muted">
              {stats.map((s) => (
                <span key={s.label}>
                  <span className="font-semibold text-foreground">
                    {s.value}
                  </span>{" "}
                  {s.label.toLowerCase()}
                </span>
              ))}
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-(--line) pt-3">
          <Tabs label="Profile" tabs={tabs} value={tab} onChange={setTab} />
        </div>
      </section>

      {tab === "posts" ? (
        own.length > 0 ? (
          <div className="mx-auto w-full max-w-[45rem] space-y-3">
            {own.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <Empty title="No reports yet">
            Your posts about public money will show here.
          </Empty>
        )
      ) : (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          {photos.map((src) => (
            <li
              key={src}
              className="relative aspect-square overflow-hidden rounded-[7px] bg-(--hover)"
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="(min-width: 1280px) 240px, 30vw"
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      )}
    </PageGrid>
  );
}
