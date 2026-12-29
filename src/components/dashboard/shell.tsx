"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { ButtonLink } from "@/components/dashboard/kit/button";
import { GroupPhoto } from "@/components/dashboard/group-bits";
import { CountBadge } from "@/components/dashboard/kit/count-badge";
import {
  CampaignsIcon,
  ChevronRightIcon,
  GroupsIcon,
  HomeIcon,
  MessagesIcon,
  NotificationsIcon,
  OrganizationsIcon,
  SearchIcon,
  SavedIcon,
  SidebarIcon,
  SmartReportIcon,
  TrendsIcon,
  type IconComponent,
} from "@/components/icons";
import {
  setSidebarCollapsed,
  useSidebarCollapsed,
} from "@/components/dashboard/sidebar-state";
import { SearchModal } from "@/components/dashboard/search-modal";
import {
  ThemeToggle,
  useDashboardTheme,
} from "@/components/dashboard/theme-toggle";
import { useUnreadMessages } from "@/hooks/use-messages";
import { unreadNotifications } from "@/lib/dashboard/inbox";
import { useSession } from "@/lib/auth/session";
import { useMe } from "@/lib/dashboard/me-store";
import { useMyGroups } from "@/lib/groups/mine";
import { cn } from "@/lib/utils";

/*
 * The signed-in dashboard frame (desktop for now): a white sidebar (logo,
 * main sections, your groups, "New campaign"; nothing the top bar
 * already has) beside a soft grey
 * page with a slim white top bar (page title, feed tabs, messages,
 * notifications, me).
 * The sidebar folds down to an icon rail with the panel button by the
 * logo (or Ctrl/⌘ + B) and remembers how you left it. Folded, each icon
 * shows its name beside it on hover. All icons are our own soft set.
 */
const NAV: {
  href: string;
  label: string;
  icon: IconComponent;
}[] = [
  { href: "/feed", label: "Feed", icon: HomeIcon },
  { href: "/trends", label: "Trends", icon: TrendsIcon },
  {
    href: "/campaigns",
    label: "Campaigns",
    icon: CampaignsIcon,
  },
  { href: "/smart-report", label: "Smart report", icon: SmartReportIcon },
  {
    href: "/groups",
    label: "Groups",
    icon: GroupsIcon,
  },
  { href: "/organizations", label: "Organizations", icon: OrganizationsIcon },
  { href: "/saved", label: "Saved", icon: SavedIcon },
];

/* The pages in the phone tab bar; the rest are in the menu. */
/* The phone tab bar: two pages, the round "+" (new campaign), two pages.
   The rest are in the menu. */
/* Phone sub-screens: their top bar shows ‹ back and the page name. */
const SUB_SCREENS: Record<string, { title: string; back: string }> = {
  "/profile/reports": { title: "My posts", back: "/profile" },
  "/profile/photos": { title: "My photos", back: "/profile" },
  "/saved": { title: "Saved", back: "/profile" },
  "/organizations": { title: "Organizations", back: "/profile" },
  "/messages": { title: "Messages", back: "/profile" },
  "/notifications": { title: "Notifications", back: "/profile" },
  "/campaigns/new": { title: "New campaign", back: "/campaigns" },
  "/groups/new": { title: "Create group", back: "/groups" },
};

/* One campaign, group, post or person: named by what it's under. */
const ONE_OF = [
  { in: "/campaigns", title: "Campaign", back: "/campaigns" },
  { in: "/groups", title: "Group", back: "/groups" },
  { in: "/organizations", title: "Organization", back: "/organizations" },
  { in: "/trends", title: "Trend", back: "/trends" },
  { in: "/posts", title: "Post", back: "/feed" },
  { in: "/people", title: "Profile", back: "/feed" },
];

/* Phones: the name in the top bar for each main page. */
const PAGE_NAMES: Record<string, string> = {
  "/trends": "Trends",
  "/smart-report": "Smart report",
  "/smart-report/mine": "My reports",
  "/smart-report/published": "Published reports",
  "/campaigns": "Campaigns",
  "/groups": "Groups",
  "/profile": "Profile",
};

/* The phone tab bar: five pages, evenly spaced. Creating a campaign or a
   group starts from the button on those pages. */
const MOBILE_TABS = [
  "/feed",
  "/trends",
  "/smart-report",
  "/campaigns",
  "/groups",
];

const EASE = "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]";

export function DashboardShell({ children }: { children: ReactNode }) {
  const unreadMessages = useUnreadMessages();
  // You, as you've set yourself up in Edit profile.
  const { person: me, stats } = useMe();
  // Campaigns are open to everyone, so there may be nobody signed in.
  const session = useSession().status;
  const signedIn = session === "in";
  const path = usePathname();
  const loginHere = `/login?next=${encodeURIComponent(path)}`;
  const active = (href: string) => path === href || path.startsWith(`${href}/`);
  // Phones: pages opened from your profile (and the create forms) are
  // sub-screens with their own top bar and no bottom tab bar.
  const sub =
    SUB_SCREENS[path] ??
    // A single campaign (/campaigns/<id>) is a sub-screen of Campaigns.
    ONE_OF.find((x) => path.startsWith(`${x.in}/`));
  // Phones: the main pages show their name in the top bar (the Feed
  // keeps the logo, as home).
  const pageName = PAGE_NAMES[path];
  const collapsed = useSidebarCollapsed();
  const toggle = () => setSidebarCollapsed(!collapsed);
  // On phones and tablets the sidebar slides in over the page.
  const [drawer, setDrawer] = useState(false);
  // The drawer always shows the full sidebar, never the folded rail.
  const folded = collapsed && !drawer;
  useDashboardTheme();

  // The search window (opened from the top bar or Ctrl/⌘ + K).
  const [searching, setSearching] = useState(false);

  // Ctrl/⌘ + B folds and unfolds the sidebar, as in most desktop apps;
  // Ctrl/⌘ + K opens the search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebarCollapsed(!collapsed);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [collapsed]);

  return (
    <div className="dash flex min-h-dvh" data-subpage={sub ? "" : undefined}>
      {/* Sidebar, in the reference's style: the logo row joins the top
          bar; below it, on the page grey, a profile card, a menu card
          (solid pill for the current page, small count badges, then your
          groups). Scrolls inside when the window
          is short. Folded, only icons and photos show, with hover names. */}
      {drawer && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setDrawer(false)}
          className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[6px] lg:hidden"
        />
      )}

      <aside
        // Picking a page in the slide-in sidebar closes it.
        onClick={(e) => {
          if (drawer && (e.target as HTMLElement).closest("a"))
            setDrawer(false);
        }}
        className={cn(
          "h-dvh shrink-0 flex-col bg-(--page) transition-[width]",
          EASE,
          drawer
            ? "fixed inset-y-0 left-0 z-50 flex w-[17rem] shadow-[0_0_40px_rgb(0_0_0/0.25)]"
            : cn(
                "sticky top-0 z-40 hidden lg:flex",
                folded ? "w-20" : "w-[17rem]",
              ),
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center bg-(--chrome)",
            folded ? "justify-center" : "justify-between pr-3 pl-5",
          )}
        >
          <Link href="/feed" aria-label="Follow The Money home">
            {folded ? (
              <Image
                src="/brand/ftm-mark.png"
                alt="Follow The Money"
                width={790}
                height={731}
                priority
                className="h-8 w-auto"
              />
            ) : (
              <>
                <Image
                  src="/brand/ftm-logo.png"
                  alt="Follow The Money"
                  width={2442}
                  height={814}
                  priority
                  className="logo-on-light h-9 w-auto"
                />
                <Image
                  src="/brand/ftm-logo-white.png"
                  alt=""
                  width={2442}
                  height={814}
                  className="logo-on-dark h-9 w-auto"
                />
              </>
            )}
          </Link>
          {!folded && (
            <FoldButton
              collapsed={false}
              onClick={drawer ? () => setDrawer(false) : toggle}
            />
          )}
        </div>

        <div
          className={cn(
            "min-h-0 flex-1 space-y-3 px-3 py-3",
            folded
              ? "overflow-visible"
              : "[scrollbar-width:thin] overflow-y-auto",
          )}
        >
          {folded && (
            <div className="flex justify-center">
              <FoldButton collapsed onClick={toggle} />
            </div>
          )}

          {/* You, or a way in for visitors */}
          {signedIn ? (
            <Link
              href="/profile"
              aria-label={folded ? "Your profile" : undefined}
              className={cn(
                "block rounded-[7px] bg-(--side-card)",
                folded ? "grid place-items-center p-2" : "p-3",
              )}
            >
              <span className="flex items-center gap-2.5">
                <Avatar person={me} size="md" />
                {!folded && (
                  <span className="min-w-0">
                    <Name
                      person={me}
                      className="text-[0.8125rem] font-semibold text-foreground"
                    />
                    <span className="block truncate text-[0.6875rem] text-muted">
                      @{me.handle}
                    </span>
                  </span>
                )}
              </span>
              {!folded && (
                <span className="mt-3 grid grid-cols-3 border-t border-(--line) pt-2.5 text-center">
                  {stats.map((st) => (
                    <span key={st.label}>
                      <span className="block text-[0.8125rem] font-semibold text-foreground">
                        {st.value}
                      </span>
                      <span className="block text-[0.625rem] text-muted">
                        {st.label}
                      </span>
                    </span>
                  ))}
                </span>
              )}
            </Link>
          ) : (
            session !== "loading" &&
            !folded && (
              <div className="space-y-2.5 rounded-[7px] bg-(--side-card) p-3 text-[0.8125rem] text-muted">
                <p>Join to follow campaigns and send your own reports.</p>
                <div className="grid grid-cols-2 gap-2">
                  <ButtonLink href="/register" size="md">
                    Register
                  </ButtonLink>
                  <ButtonLink href={loginHere} variant="outline" size="md">
                    Log in
                  </ButtonLink>
                </div>
              </div>
            )
          )}

          {/* Menu and your groups */}
          <div className="rounded-[7px] bg-(--side-card) p-2">
            <nav aria-label="Dashboard">
              <ul className="space-y-0.5">
                {NAV.map(({ href, label, icon: Glyph }) => {
                  const on = active(href);
                  return (
                    <li key={href}>
                      <Tip label={label} show={folded}>
                        <Link
                          href={href}
                          aria-current={on ? "page" : undefined}
                          aria-label={folded ? label : undefined}
                          className={cn(
                            "relative flex h-9 items-center gap-2.5 overflow-hidden rounded-[7px] text-[0.8125rem] transition-colors",
                            folded ? "justify-center" : "px-2.5",
                            on
                              ? "bg-(--nav-on-bg) font-semibold text-(--nav-on-ink) [--icon-knock:var(--nav-knock)]"
                              : "text-foreground/70 hover:bg-(--hover) hover:text-foreground",
                          )}
                        >
                          <Glyph
                            active={on}
                            className="size-[1.125rem] shrink-0"
                          />
                          {!folded && (
                            <span className="flex-1 truncate">{label}</span>
                          )}
                        </Link>
                      </Tip>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <MyGroups folded={folded} />
          </div>
        </div>
      </aside>

      <div className="relative min-w-0 flex-1">
        {/* Top bar: a wide search in the centre; on the right the theme
            switch, Messages, Notifications and you. */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-end bg-(--chrome) px-3">
          {/* Phones and tablets: the logo mark (the bottom bar and your
              profile take you everywhere, so there's no menu button). */}
          {sub ? (
            <div className="mr-auto flex min-w-0 items-center gap-1 lg:hidden">
              <Link
                href={sub.back}
                aria-label="Back"
                className="grid size-10 shrink-0 place-items-center rounded-full text-foreground/80 hover:bg-(--hover)"
              >
                <ChevronRightIcon className="size-5 rotate-180" />
              </Link>
              <h1 className="truncate text-lg font-bold text-foreground">
                {sub.title}
              </h1>
            </div>
          ) : pageName ? (
            // Phones: the page's own name, big, where the logo would be.
            <h1 className="mr-auto truncate pl-1 text-xl font-bold tracking-tight text-foreground lg:hidden">
              {pageName}
            </h1>
          ) : (
            <div className="mr-auto flex items-center gap-1 pl-1 lg:hidden">
              <Link href="/feed" aria-label="Follow The Money home">
                <Image
                  src="/brand/ftm-mark.png"
                  alt="Follow The Money"
                  width={790}
                  height={731}
                  className="h-7 w-auto"
                />
              </Link>
            </div>
          )}
          {/* Centred on the whole window (logo row included), not just the
              main column; never wide enough to touch the logo on the left
              or the buttons on the right. */}
          <div className="fixed top-3.5 left-1/2 z-50 hidden w-[min(44rem,calc(100vw-36rem))] -translate-x-1/2 lg:block">
            <HeaderSearch onOpen={() => setSearching(true)} />
          </div>
          <div
            className={cn(
              "items-center justify-end gap-1.5",
              sub ? "hidden lg:flex" : "flex",
            )}
          >
            <button
              type="button"
              onClick={() => setSearching(true)}
              aria-label="Search"
              className="grid size-9 place-items-center rounded-[7px] text-foreground/60 hover:bg-(--hover) hover:text-foreground lg:hidden"
            >
              <SearchIcon className="size-[1.125rem]" />
            </button>
            {/* Phones switch the theme from the profile screen. */}
            <ThemeToggle className="hidden lg:grid" />
            {signedIn ? (
              <>
                <HeaderItem
                  href="/messages"
                  label="Messages"
                  icon={MessagesIcon}
                  on={active("/messages")}
                  count={unreadMessages}
                />
                <HeaderItem
                  href="/notifications"
                  label="Notifications"
                  icon={NotificationsIcon}
                  on={active("/notifications")}
                  count={unreadNotifications}
                />
                <Link
                  href="/profile"
                  aria-current={active("/profile") ? "page" : undefined}
                  aria-label="Your profile"
                  className="group ml-2 flex items-center justify-center rounded-full"
                >
                  {/* Your photo inside a dotted ring, like "Your report" on the
                  feed; the ring turns full red on your profile or on hover. */}
                  <span
                    className={cn(
                      "rounded-full border-2 border-dotted p-[3px] transition-colors",
                      active("/profile")
                        ? "border-primary"
                        : "border-primary/45 group-hover:border-primary",
                    )}
                  >
                    <Avatar person={me} size="sm" />
                  </span>
                </Link>
              </>
            ) : (
              session !== "loading" && (
                <ButtonLink href={loginHere} size="md" className="ml-2">
                  Log in
                </ButtonLink>
              )
            )}
          </div>
        </header>

        <div className={cn(sub ? "pb-6" : "pb-20", "lg:pb-0")}>{children}</div>
      </div>

      <SearchModal open={searching} onClose={() => setSearching(false)} />

      {/* Phones and tablets: the main pages as a tab bar at the bottom, with
          no centre button: create from the Campaigns and Groups pages. */}
      <nav
        aria-label="Main"
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 h-16 items-stretch justify-between border-t border-(--line) bg-(--chrome) px-3 pb-[env(safe-area-inset-bottom)] lg:hidden",
          sub ? "hidden" : "flex",
        )}
      >
        {MOBILE_TABS.map((h) => (
          <TabLink
            key={h}
            item={NAV.find((n) => n.href === h)!}
            on={active(h)}
          />
        ))}
      </nav>
    </div>
  );
}

/** Your groups in the sidebar; nothing until you're in one. */
function MyGroups({ folded }: { folded: boolean }) {
  const groups = useMyGroups();
  if (!groups?.length) return null;
  return (
    <>
      <hr className="mx-1 my-2.5 border-(--line)" />
      {!folded && (
        <p className="px-2.5 pb-1.5 text-[0.625rem] font-semibold tracking-wider text-muted uppercase">
          My groups
        </p>
      )}
      <ul className="space-y-0.5">
        {groups.slice(0, 5).map((g) => (
          <li key={g.id}>
            <Tip label={g.name} show={folded}>
              <Link
                href={`/groups/${g.id}`}
                aria-label={folded ? g.name : undefined}
                className={cn(
                  "flex h-9 items-center gap-2.5 rounded-[7px] hover:bg-(--hover)",
                  folded ? "justify-center" : "px-2.5",
                )}
              >
                <GroupPhoto
                  group={g}
                  className="size-6 rounded-[5px] text-[0.625rem]"
                />
                {!folded && (
                  <span className="truncate text-[0.8125rem] font-medium text-foreground">
                    {g.name}
                  </span>
                )}
              </Link>
            </Tip>
          </li>
        ))}
      </ul>
      {!folded && groups.length > 5 && (
        <Link
          href="/groups"
          className="mt-1 block px-2.5 py-1.5 text-xs font-medium text-muted hover:text-foreground"
        >
          View all
        </Link>
      )}
    </>
  );
}

/**
 * A small dark label to the right of a sidebar item, shown on hover or
 * keyboard focus. Used when the sidebar is folded, so icons keep names.
 */
export function Tip({
  label,
  keys,
  show = true,
  children,
}: {
  label: string;
  keys?: string;
  show?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="group/tip relative">
      {children}
      {show && (
        <span
          role="tooltip"
          className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 flex -translate-y-1/2 items-center gap-2 rounded-[8px] bg-foreground px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-opacity delay-0 group-hover/tip:opacity-100 group-hover/tip:delay-150 group-has-[:focus-visible]/tip:opacity-100"
        >
          {label}
          {keys && <span className="text-white/55">{keys}</span>}
        </span>
      )}
    </div>
  );
}

/**
 * A compact top-bar icon button (Messages, Notifications): a small
 * rounded square with a hairline edge; the icon turns solid and red when
 * you're on that page, with a small red count while something is unread.
 */
export function HeaderItem({
  href,
  label,
  icon: Glyph,
  on,
  count = 0,
}: {
  href: string;
  label: string;
  icon: IconComponent;
  on: boolean;
  count?: number;
}) {
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      aria-label={count ? `${label} (${count} unread)` : label}
      title={label}
      className={cn(
        "relative grid size-9 place-items-center rounded-[7px] transition-colors",
        on
          ? "text-primary"
          : "text-foreground/60 hover:bg-(--hover) hover:text-foreground",
      )}
    >
      {/* The count sits on the icon's top-right corner, touching it. */}
      <span className="relative">
        <Glyph active={on} className="size-[1.125rem]" />
        {!on && (
          <CountBadge
            count={count}
            size="sm"
            className="absolute -top-[5px] -right-[7px] ring-2 ring-(--chrome)"
          />
        )}
      </span>
    </Link>
  );
}

/**
 * The top bar's search: it looks like a slim search box, but it's a
 * button that opens the search window (no typing in the bar itself).
 */
function HeaderSearch({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Search campaigns, people, groups"
      className="flex h-10 w-full items-center gap-2.5 rounded-md border border-(--field-line) bg-(--card) pr-2 pl-3.5 text-left text-[0.8125rem] text-foreground/45 transition-colors hover:border-foreground/25"
    >
      <SearchIcon className="size-4 shrink-0" />
      <span className="flex-1 truncate">Search campaigns, people, groups</span>
      <kbd className="rounded-[5px] border border-(--field-line) px-1.5 py-0.5 font-sans text-[0.6875rem] text-muted">
        Ctrl K
      </kbd>
    </button>
  );
}

/** The panel button that folds or opens the sidebar (also Ctrl/⌘ + B). */
export function FoldButton({
  collapsed,
  onClick,
}: {
  collapsed: boolean;
  onClick: () => void;
}) {
  const label = collapsed ? "Open sidebar" : "Close sidebar";
  return (
    <Tip label={label} keys="Ctrl B">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-expanded={!collapsed}
        className="grid size-9 place-items-center rounded-[7px] text-foreground/50 transition-colors hover:bg-(--hover) hover:text-foreground"
      >
        <SidebarIcon collapsed={collapsed} className="size-5" />
      </button>
    </Tip>
  );
}

/** One page in the phone tab bar: its icon over its name. */
function TabLink({
  item: { href, label, icon: Glyph },
  on,
}: {
  item: (typeof NAV)[number];
  on: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[0.6875rem] whitespace-nowrap",
        on ? "font-semibold text-primary" : "text-foreground/60",
      )}
    >
      <Glyph active={on} className="size-6" />
      {label}
    </Link>
  );
}
