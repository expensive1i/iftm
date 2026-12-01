"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type CSSProperties, type ReactNode } from "react";

import {
  FEED_TABS,
  setFeedTab,
  useFeedTab,
} from "@/components/dashboard/feed-tab";
import { Avatar } from "@/components/dashboard/avatar";
import {
  CampaignsIcon,
  ChevronRightIcon,
  DiscoverIcon,
  FollowingIcon,
  ForYouIcon,
  GroupsIcon,
  HomeIcon,
  MessagesIcon,
  NearMeIcon,
  NotificationsIcon,
  OrganizationsIcon,
  PlusIcon,
  SavedIcon,
  SidebarIcon,
  TrendsIcon,
  type IconComponent,
} from "@/components/icons";
import {
  setSidebarCollapsed,
  useSidebarCollapsed,
} from "@/components/dashboard/sidebar-state";
import {
  ThemeToggle,
  useDashboardTheme,
} from "@/components/dashboard/theme-toggle";
import { unreadMessages, unreadNotifications } from "@/lib/dashboard/inbox";
import { groups, me } from "@/lib/dashboard/sample";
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
const NAV: { href: string; label: string; icon: IconComponent }[] = [
  { href: "/feed", label: "Feed", icon: HomeIcon },
  { href: "/trends", label: "Trends", icon: TrendsIcon },
  { href: "/discover", label: "Discover", icon: DiscoverIcon },
  { href: "/groups", label: "Groups", icon: GroupsIcon },
  { href: "/organizations", label: "Organizations", icon: OrganizationsIcon },
  { href: "/saved", label: "Saved", icon: SavedIcon },
];

const EASE = "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]";

export function DashboardShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const active = (href: string) => path === href || path.startsWith(`${href}/`);
  const collapsed = useSidebarCollapsed();
  const toggle = () => setSidebarCollapsed(!collapsed);
  useDashboardTheme();

  // Ctrl/⌘ + B folds and unfolds the sidebar, as in most desktop apps.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebarCollapsed(!collapsed);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [collapsed]);

  // Labels fade out as the rail narrows, and back in as it opens.
  const fade = cn(
    "whitespace-nowrap transition-opacity",
    EASE,
    collapsed ? "pointer-events-none opacity-0" : "opacity-100",
  );

  return (
    <div
      className="dash flex min-h-dvh"
      // Pages cap their width with this; folding the sidebar frees 12rem,
      // so the content widens by the same and the side margins hold.
      style={
        {
          "--page-max": collapsed ? "84rem" : "72rem",
          "--side-w": collapsed ? "5rem" : "17rem",
        } as CSSProperties
      }
    >
      {/* Sidebar */}
      <aside
        className={cn(
          "sticky top-0 z-40 flex h-dvh shrink-0 flex-col bg-(--chrome) px-4 py-6 transition-[width]",
          EASE,
          collapsed ? "w-20" : "w-[17rem]",
        )}
      >
        {/* Logo and the fold button. Folded, the logo becomes the mark
            and the button sits under it. */}
        <div
          className={cn(
            "flex items-center",
            collapsed ? "flex-col gap-4" : "justify-between pl-2",
          )}
        >
          <Link href="/feed" aria-label="Follow The Money home">
            {collapsed ? (
              <Image
                src="/brand/ftm-mark.png"
                alt="Follow The Money"
                width={790}
                height={731}
                priority
                className="h-9 w-auto"
              />
            ) : (
              <>
                <Image
                  src="/brand/ftm-logo.png"
                  alt="Follow The Money"
                  width={2442}
                  height={814}
                  priority
                  className="logo-on-light h-10 w-auto"
                />
                <Image
                  src="/brand/ftm-logo-white.png"
                  alt=""
                  width={2442}
                  height={814}
                  className="logo-on-dark h-10 w-auto"
                />
              </>
            )}
          </Link>
          <Tip
            label={collapsed ? "Open sidebar" : "Close sidebar"}
            keys="Ctrl B"
          >
            <button
              type="button"
              onClick={toggle}
              aria-label={collapsed ? "Open sidebar" : "Close sidebar"}
              aria-expanded={!collapsed}
              className="flex size-10 items-center justify-center rounded-[7px] text-foreground/50 transition-colors hover:bg-(--hover) hover:text-foreground"
            >
              <SidebarIcon collapsed={collapsed} className="size-[1.375rem]" />
            </button>
          </Tip>
        </div>

        <nav className="mt-7" aria-label="Dashboard">
          <ul className="space-y-1">
            {NAV.map(({ href, label, icon: Glyph }) => {
              const on = active(href);
              return (
                <li key={href}>
                  <Tip label={label} show={collapsed}>
                    <Link
                      href={href}
                      aria-current={on ? "page" : undefined}
                      aria-label={collapsed ? label : undefined}
                      className={cn(
                        "flex h-12 items-center gap-3.5 overflow-hidden rounded-[7px] px-3 text-[0.9375rem] transition-colors",
                        on
                          ? "bg-(--tint) font-semibold text-primary"
                          : "text-foreground/70 hover:bg-(--hover) hover:text-foreground",
                      )}
                    >
                      <Glyph active={on} className="size-6 shrink-0" />
                      <span className={fade}>{label}</span>
                    </Link>
                  </Tip>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* A fine line between the menu and your groups */}
        <hr className="mx-3 mt-6 border-(--line)" />

        <div className="mt-5 flex-1">
          <p
            className={cn(
              "flex h-5 items-center justify-between px-3 text-xs font-semibold text-muted",
              fade,
            )}
          >
            My groups
            <span className="text-[0.6875rem]">{groups.length}</span>
          </p>
          <ul className="mt-2 space-y-0.5">
            {groups.map((g) => (
              <li key={g.name}>
                <Tip label={g.name} show={collapsed}>
                  <Link
                    href="/groups"
                    aria-label={collapsed ? g.name : undefined}
                    className="flex items-center gap-3 overflow-hidden rounded-[7px] px-1.5 py-1.5 hover:bg-(--hover)"
                  >
                    <span className="relative size-9 shrink-0 overflow-hidden rounded-full">
                      <Image
                        src={g.photo}
                        alt=""
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </span>
                    <span className={cn("min-w-0", fade)}>
                      <span className="block truncate text-sm font-medium text-foreground">
                        {g.name}
                      </span>
                      <span className="block text-xs text-muted">
                        {g.members}
                      </span>
                    </span>
                  </Link>
                </Tip>
              </li>
            ))}
          </ul>
          <Link
            href="/groups"
            tabIndex={collapsed ? -1 : undefined}
            className={cn(
              "mt-2 inline-flex h-8 items-center gap-1 rounded-[7px] px-3 text-sm font-semibold text-primary hover:bg-(--tint)",
              fade,
            )}
          >
            See all
            <ChevronRightIcon className="size-4" />
          </Link>
        </div>

        {/* New campaign: a light row with a small red + rather than a
            heavy red block; folded, just the red circle. */}
        <hr className="mx-3 border-(--line)" />
        <Tip label="New campaign" show={collapsed}>
          <Link
            href="/campaigns/new"
            aria-label={collapsed ? "New campaign" : undefined}
            className="mt-3 flex h-12 items-center gap-3 overflow-hidden rounded-[7px] px-2 transition-colors hover:bg-(--tint)"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-white">
              <PlusIcon className="size-[1.125rem]" />
            </span>
            <span className={cn("min-w-0", fade)}>
              <span className="block text-sm font-semibold text-foreground">
                New campaign
              </span>
              <span className="block text-xs text-muted">
                Rally people around a cause
              </span>
            </span>
          </Link>
        </Tip>
      </aside>

      {/* The page sits in the frame like a rounded panel: 20px curves at
          both top corners, with the edge line following them (near-white in
          light, black in dark). Fixed, so it holds while
          you scroll, and it follows the sidebar as it folds. The chrome
          colour spread around it covers content passing under the corner. */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none fixed top-16 right-0 bottom-0 left-(--side-w) z-20 rounded-t-[20px] border-x border-t border-(--chrome-line) shadow-[0_0_0_24px_var(--chrome)] transition-[left]",
          EASE,
        )}
      />
      <div className="relative min-w-0 flex-1">
        {/* Top bar: white with a fine line under it. The page title on the
            left; on the feed, LinkedIn-style tabs in the middle; on the
            right Messages, Notifications, and your round photo. Items are our own icon over a small label; the current
            one turns solid and red. */}
        <header className="sticky top-0 z-30 flex h-16 items-stretch gap-6 bg-(--chrome) px-8">
          <HeaderTabs path={path} />
          <div className="ml-auto flex items-stretch">
            <ThemeToggle />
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
              className="group my-auto ml-3 flex size-12 items-center justify-center rounded-full"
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
          </div>
        </header>

        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}

/**
 * A small dark label to the right of a sidebar item, shown on hover or
 * keyboard focus. Used when the sidebar is folded, so icons keep names.
 */
function Tip({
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
 * A top-bar link (Messages, Notifications): our icon over a small label,
 * solid on a soft red tint when you're on that page, with a small red
 * count while something is unread.
 */
function HeaderItem({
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
      className={cn(
        "my-auto flex h-12 w-24 flex-col items-center justify-center gap-0.5 rounded-[7px] text-xs transition-colors",
        on
          ? "font-semibold text-primary"
          : "text-foreground/55 hover:text-foreground",
      )}
    >
      <span className="relative">
        <Glyph active={on} className="size-6" />
        {count > 0 && !on && (
          <span className="absolute -top-1 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.625rem] leading-none font-bold text-white ring-2 ring-(--card)">
            {count}
          </span>
        )}
      </span>
      {label}
    </Link>
  );
}

const TAB_ICONS: Record<(typeof FEED_TABS)[number], IconComponent> = {
  "For you": ForYouIcon,
  Following: FollowingIcon,
  Campaigns: CampaignsIcon,
  "Near me": NearMeIcon,
};

/**
 * The top bar's main links, on every page, LinkedIn-style: icon over
 * label, solid on a soft tint when current. For you, Following and Near me
 * open the feed on that view; Campaigns opens the campaigns pages (and
 * stays lit on a campaign and on New campaign).
 */
function HeaderTabs({ path }: { path: string }) {
  const tab = useFeedTab();
  const onFeed = path === "/feed";
  return (
    <nav aria-label="Main" className="mx-auto flex items-stretch gap-1">
      {FEED_TABS.map((t) => {
        const toCampaigns = t === "Campaigns";
        const on = toCampaigns
          ? path === "/campaigns" || path.startsWith("/campaigns/")
          : onFeed && tab === t;
        const Glyph = TAB_ICONS[t];
        return (
          <Link
            key={t}
            href={toCampaigns ? "/campaigns" : "/feed"}
            onClick={toCampaigns ? undefined : () => setFeedTab(t)}
            aria-current={on ? "page" : undefined}
            className={cn(
              "my-auto flex h-12 w-24 flex-col items-center justify-center gap-0.5 rounded-[7px] text-xs transition-colors",
              on
                ? "font-semibold text-primary"
                : "text-foreground/55 hover:text-foreground",
            )}
          >
            <Glyph active={on} className="size-6" />
            {t}
          </Link>
        );
      })}
    </nav>
  );
}
