"use client";

import Link from "next/link";

import type { BulkAction } from "@/components/admin/data-table";
import { Decisions } from "@/components/admin/ui";
import type { MenuItem } from "@/components/dashboard/action-menu";
import {
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  LinkIcon,
  TrashIcon,
} from "@/components/icons";
import type { ContentActions } from "@/hooks/use-content";
import type { Content } from "@/lib/admin/content";

/*
 * The same choices for posts, comments, campaigns and reported content:
 * the row menu, the actions on ticked rows, and the buttons in the panel.
 */
export const contentMenu = <T extends Content>(
  c: T,
  on: ContentActions<T>,
): MenuItem[] => [
  ...(c.hidden
    ? []
    : [
        {
          label: "See it on the app",
          icon: LinkIcon,
          onSelect: () => void window.open(c.href, "_blank", "noopener"),
        },
      ]),
  c.hidden
    ? { label: "Show again", icon: EyeIcon, onSelect: () => on.show([c]) }
    : { label: "Hide", icon: EyeOffIcon, onSelect: () => on.hide([c]) },
  {
    label: "Delete",
    icon: TrashIcon,
    danger: true,
    divide: true,
    onSelect: () => on.del([c]),
  },
];

export const contentBulk = <T extends Content>(
  rows: T[],
  on: ContentActions<T>,
): BulkAction[] => {
  const picked = (ids: string[]) => rows.filter((r) => ids.includes(r.id));
  return [
    {
      label: "Hide",
      icon: EyeOffIcon,
      run: (ids) => on.hide(picked(ids).filter((c) => !c.hidden)),
    },
    {
      label: "Show",
      icon: EyeIcon,
      run: (ids) => on.show(picked(ids).filter((c) => c.hidden)),
    },
    {
      label: "Delete",
      icon: TrashIcon,
      danger: true,
      run: (ids) => on.del(picked(ids)),
    },
  ];
};

export function ContentDecisions<T extends Content>({
  item: c,
  on,
}: {
  item: T;
  on: ContentActions<T>;
}) {
  return (
    <Decisions
      items={[
        {
          key: "show",
          label: c.hidden ? "Put it back" : "Keep it",
          does: "Everyone can see it.",
          icon: CheckCircleIcon,
          tone: "dark",
          chosen: !c.hidden,
          onClick: () => c.hidden && on.show([c]),
        },
        {
          key: "hide",
          label: "Hide it",
          does: "Nobody sees it on the app. You can put it back.",
          icon: EyeOffIcon,
          tone: "outline",
          chosen: c.hidden,
          onClick: () => !c.hidden && on.hide([c]),
        },
        {
          key: "delete",
          label: "Delete it",
          does: "Gone for good, for everyone.",
          icon: TrashIcon,
          tone: "danger",
          onClick: () => on.del([c]),
        },
      ]}
    />
  );
}

/** A link to it on the app, in a new tab. Hidden ones can't be opened there. */
export function SeeOnApp({ item: c }: { item: Content }) {
  if (c.hidden) return null;
  return (
    <Link
      href={c.href}
      target="_blank"
      className="mt-6 inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-foreground underline-offset-4 hover:underline"
    >
      <LinkIcon className="size-4" />
      See it on the app
    </Link>
  );
}
