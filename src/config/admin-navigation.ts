import {
  CampaignsIcon,
  ChartIcon,
  ClockIcon,
  CommentIcon,
  DocumentIcon,
  FlagIcon,
  GlobeIcon,
  GridIcon,
  GroupsIcon,
  MegaphoneIcon,
  MessagesIcon,
  OrganizationsIcon,
  PhotoIcon,
  PostsIcon,
  ProfileIcon,
  SettingsIcon,
  ShieldIcon,
  SmartReportIcon,
  TrendsIcon,
  VerifiedIcon,
  WalletIcon,
  type IconComponent,
} from "@/components/icons";
import type { AdminRole } from "@/lib/admin/me";

/*
 * The admin's menu, in plain words so anyone on the team can find their
 * way. Each section groups pages by what the admin is doing.
 * "My account" is under your photo in the top bar, not repeated here.
 */
export type AdminNavItem = {
  href: string;
  label: string;
  icon: IconComponent;
  /** Who can use it, as the API has it; everyone on the team if left out. */
  for?: readonly AdminRole[];
  /**
   * The API has nothing for this page yet, so it still shows made-up rows.
   * Kept out of the menu; take this off once the page is connected.
   */
  sample?: boolean;
};

const ADMINS = ["Super Admin", "Country Admin"] as const;
const SUPER = ["Super Admin"] as const;

export const ADMIN_NAV: { title?: string; items: AdminNavItem[] }[] = [
  {
    items: [{ href: "/admin", label: "Overview", icon: GridIcon }],
  },
  {
    title: "Check and decide",
    items: [
      {
        href: "/admin/smart-reports",
        label: "Smart reports",
        icon: SmartReportIcon,
      },
      {
        href: "/admin/reported",
        label: "Reported content",
        icon: FlagIcon,
        for: ADMINS,
      },
      {
        href: "/admin/verification",
        label: "Verification requests",
        icon: VerifiedIcon,
        sample: true,
      },
    ],
  },
  {
    title: "Content",
    items: [
      {
        href: "/admin/campaigns",
        label: "Campaigns",
        icon: CampaignsIcon,
        for: ADMINS,
      },
      { href: "/admin/posts", label: "Posts", icon: PostsIcon, for: ADMINS },
      {
        href: "/admin/comments",
        label: "Comments",
        icon: CommentIcon,
        for: ADMINS,
      },
      {
        href: "/admin/media",
        label: "Photos & files",
        icon: PhotoIcon,
        sample: true,
      },
    ],
  },
  {
    title: "People",
    items: [
      { href: "/admin/users", label: "Users", icon: ProfileIcon, for: ADMINS },
      {
        href: "/admin/groups",
        label: "Groups",
        icon: GroupsIcon,
      },
      {
        href: "/admin/organizations",
        label: "Organizations",
        icon: OrganizationsIcon,
        for: ADMINS,
      },
      {
        href: "/admin/messages",
        label: "Reported messages",
        icon: MessagesIcon,
        sample: true,
      },
    ],
  },
  {
    title: "Money and figures",
    items: [
      {
        href: "/admin/budgets",
        label: "Budgets & spending",
        icon: WalletIcon,
        sample: true,
      },
      { href: "/admin/analytics", label: "Analytics", icon: ChartIcon },
      {
        href: "/admin/countries",
        label: "Countries",
        icon: GlobeIcon,
        for: ADMINS,
      },
      { href: "/admin/trends", label: "Trends & topics", icon: TrendsIcon },
    ],
  },
  {
    title: "Website",
    items: [
      {
        href: "/admin/website",
        label: "Website pages",
        icon: DocumentIcon,
        sample: true,
      },
      {
        href: "/admin/announcements",
        label: "Announcements",
        icon: MegaphoneIcon,
        for: SUPER,
      },
    ],
  },
  {
    title: "Admin",
    items: [
      {
        href: "/admin/team",
        label: "Admin team",
        icon: ShieldIcon,
        for: SUPER,
      },
      {
        href: "/admin/activity",
        label: "Admin activity",
        icon: ClockIcon,
        for: ADMINS,
      },
      {
        href: "/admin/settings",
        label: "Settings",
        icon: SettingsIcon,
        sample: true,
      },
    ],
  },
];

/** The menu for one role: only pages they can use, and that are ready. */
export const navFor = (role: AdminRole) =>
  ADMIN_NAV.map((s) => ({
    ...s,
    items: s.items.filter((i) => !i.sample && (i.for ?? [role]).includes(role)),
  })).filter((s) => s.items.length);

/** The menu's entry for an address. */
export const adminPageAt = (path: string) =>
  ADMIN_NAV.flatMap((s) => s.items).find((i) => i.href === path);

/** Every page with its name, for the top bar on phones. */
export const ADMIN_PAGES: Record<string, string> = {
  ...Object.fromEntries(
    ADMIN_NAV.flatMap((s) => s.items).map((i) => [i.href, i.label]),
  ),
  "/admin/account": "My account",
};

/** Each page's menu section ("Check and decide"), shown before its name. */
export const ADMIN_SECTIONS: Record<string, string> = Object.fromEntries(
  ADMIN_NAV.flatMap((s) =>
    s.title ? s.items.map((i) => [i.href, s.title as string]) : [],
  ),
);
