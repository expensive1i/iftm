"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import {
  CampaignsIcon,
  DiscoverIcon,
  GroupsIcon,
  HomeIcon,
  MessagesIcon,
  NotificationsIcon,
  OrganizationsIcon,
  SearchIcon,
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
import { setPendingSearch } from "@/lib/dashboard/search";
import { groups, me, profile } from "@/lib/dashboard/sample";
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
  /** A small count badge, e.g. new campaigns, and its colour. */
  count?: number;
  tone?: string;
}[] = [
  { href: "/feed", label: "Feed", icon: HomeIcon },
  { href: "/trends", label: "Trends", icon: TrendsIcon },
  {
    href: "/campaigns",
    label: "Campaigns",
    icon: CampaignsIcon,
    count: 4,
    tone: "bg-primary",
  },
  { href: "/discover", label: "Discover", icon: DiscoverIcon },
  {
    href: "/groups",
    label: "Groups",
    icon: GroupsIcon,
    count: 2,
    tone: "bg-[#7C3AED]",
  },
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

  return (
    <div
      className="dash flex min-h-dvh"
      // Pages cap their width with this; folding the sidebar frees 12rem,
      // so the content widens by the same and the side margins hold.
      style={{} as CSSProperties}
    >
      {/* Sidebar, in the reference's style: the logo row joins the top
          bar; below it, on the page grey, a profile card, a menu card
          (solid pill for the current page, small count badges, then your
          groups). Scrolls inside when the window
          is short. Folded, only icons and photos show, with hover names. */}
      <aside
        className={cn(
          "sticky top-0 z-40 flex h-dvh shrink-0 flex-col bg-(--page) transition-[width]",
          EASE,
          collapsed ? "w-20" : "w-[17rem]",
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center bg-(--chrome)",
            collapsed ? "justify-center" : "justify-between pr-3 pl-5",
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
          {!collapsed && <FoldButton collapsed={false} onClick={toggle} />}
        </div>

        <div
          className={cn(
            "min-h-0 flex-1 space-y-3 px-3 py-3",
            collapsed
              ? "overflow-visible"
              : "[scrollbar-width:thin] overflow-y-auto",
          )}
        >
          {collapsed && (
            <div className="flex justify-center">
              <FoldButton collapsed onClick={toggle} />
            </div>
          )}

          {/* You */}
          <Link
            href="/profile"
            aria-label={collapsed ? "Your profile" : undefined}
            className={cn(
              "block rounded-[7px] bg-(--side-card)",
              collapsed ? "grid place-items-center p-2" : "p-3",
            )}
          >
            <span className="flex items-center gap-2.5">
              <Avatar person={me} size="md" />
              {!collapsed && (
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
            {!collapsed && (
              <span className="mt-3 grid grid-cols-3 border-t border-(--line) pt-2.5 text-center">
                {profile.stats.map((st) => (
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

          {/* Menu and your groups */}
          <div className="rounded-[7px] bg-(--side-card) p-2">
            <nav aria-label="Dashboard">
              <ul className="space-y-0.5">
                {NAV.map(({ href, label, icon: Glyph, count, tone }) => {
                  const on = active(href);
                  return (
                    <li key={href}>
                      <Tip label={label} show={collapsed}>
                        <Link
                          href={href}
                          aria-current={on ? "page" : undefined}
                          aria-label={collapsed ? label : undefined}
                          className={cn(
                            "relative flex h-9 items-center gap-2.5 overflow-hidden rounded-[7px] text-[0.8125rem] transition-colors",
                            collapsed ? "justify-center" : "px-2.5",
                            on
                              ? "bg-(--nav-on-bg) font-semibold text-(--nav-on-ink)"
                              : "text-foreground/70 hover:bg-(--hover) hover:text-foreground",
                          )}
                        >
                          <Glyph
                            active={on}
                            className="size-[1.125rem] shrink-0"
                          />
                          {!collapsed && (
                            <span className="flex-1 truncate">{label}</span>
                          )}
                          {count !== undefined &&
                            (collapsed ? (
                              <span
                                className={cn(
                                  "absolute top-1.5 right-2.5 size-2 rounded-full",
                                  tone,
                                )}
                              />
                            ) : (
                              <span
                                className={cn(
                                  "grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full px-1 text-[0.625rem] font-bold text-white",
                                  // On the active (solid) item, a soft white
                                  // backing so the count doesn't blend in.
                                  on ? "bg-white/25" : tone,
                                )}
                              >
                                {count}
                              </span>
                            ))}
                        </Link>
                      </Tip>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <hr className="mx-1 my-2.5 border-(--line)" />

            {!collapsed && (
              <p className="px-2.5 pb-1.5 text-[0.625rem] font-semibold tracking-wider text-muted uppercase">
                My groups
              </p>
            )}
            <ul className="space-y-0.5">
              {groups.map((g) => (
                <li key={g.name}>
                  <Tip label={g.name} show={collapsed}>
                    <Link
                      href="/groups"
                      aria-label={collapsed ? g.name : undefined}
                      className={cn(
                        "flex h-9 items-center gap-2.5 rounded-[7px] hover:bg-(--hover)",
                        collapsed ? "justify-center" : "px-2.5",
                      )}
                    >
                      <span className="relative size-6 shrink-0 overflow-hidden rounded-[5px]">
                        <Image
                          src={g.photo}
                          alt=""
                          fill
                          sizes="24px"
                          className="object-cover"
                        />
                      </span>
                      {!collapsed && (
                        <span className="truncate text-[0.8125rem] font-medium text-foreground">
                          {g.name}
                        </span>
                      )}
                    </Link>
                  </Tip>
                </li>
              ))}
            </ul>
            {!collapsed && (
              <Link
                href="/groups"
                className="mt-1 block px-2.5 py-1.5 text-xs font-medium text-muted hover:text-foreground"
              >
                View all
              </Link>
            )}
          </div>
        </div>
      </aside>

      <div className="relative min-w-0 flex-1">
        {/* Top bar: white with a fine line under it. The page title on the
            left; on the feed, LinkedIn-style tabs in the middle; on the
            right Messages, Notifications, and your round photo. Items are our own icon over a small label; the current
            one turns solid and red. */}
        {/* Top bar: a wide search in the centre; on the right the theme
            switch, Messages, Notifications and you. */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-end bg-(--chrome) px-3">
          {/* Centred on the whole window (logo row included), not just the
              main column; never wide enough to touch the logo on the left
              or the buttons on the right. */}
          <div className="fixed top-3.5 left-1/2 z-50 w-[min(44rem,calc(100vw-36rem))] -translate-x-1/2">
            <HeaderSearch />
          </div>
          <div className="flex items-center justify-end gap-1.5">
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
 * A compact top-bar icon button (Messages, Notifications): a small
 * rounded square with a hairline edge; the icon turns solid and red when
 * you're on that page, with a small red count while something is unread.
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
        {count > 0 && !on && (
          <span className="absolute -top-[5px] -right-[7px] grid h-[15px] min-w-[15px] place-items-center rounded-full bg-primary px-[3px] text-[0.5625rem] leading-none font-bold text-white ring-2 ring-(--chrome)">
            {count}
          </span>
        )}
      </span>
    </Link>
  );
}

/**
 * The top bar's search: one slim box in the middle. Enter takes you to
 * Discover with your words already in its search.
 */
function HeaderSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        setPendingSearch(q.trim());
        router.push("/discover");
      }}
      className="relative w-full"
    >
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-foreground/45" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search campaigns, people, groups"
        aria-label="Search"
        className="h-9 w-full rounded-full bg-(--hover) pr-4 pl-10 text-[0.8125rem] outline-none placeholder:text-foreground/45 focus:bg-(--card) focus:shadow-[0_0_0_1.5px_var(--primary)]"
      />
    </form>
  );
}

/** The panel button that folds or opens the sidebar (also Ctrl/⌘ + B). */
function FoldButton({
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
