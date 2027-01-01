"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import { FoldButton, Tip } from "@/components/dashboard/shell";
import {
  setSidebarCollapsed,
  useSidebarCollapsed,
} from "@/components/dashboard/sidebar-state";
import {
  ThemeToggle,
  useDashboardTheme,
} from "@/components/dashboard/theme-toggle";
import { SidebarIcon } from "@/components/icons";
import {
  ADMIN_PAGES,
  ADMIN_SECTIONS,
  adminPageAt,
  navFor,
} from "@/config/admin-navigation";
import { useAdminMe, useAdminRole } from "@/lib/admin/me";
import { cn } from "@/lib/utils";

/*
 * The admin frame, built like the dashboard's (same sidebar, fold button,
 * tooltips and top bar parts) so both feel like one product:
 *   - the sidebar: one plain white panel from top to bottom (not cards on
 *     the grey page, as in the user dashboard): logo, then the menu in
 *     plain-worded sections, only the pages your role can use
 *   - the top bar: the button that folds the sidebar (Ctrl/⌘ + B), theme,
 *     and you (photo, name and role; opens My account)
 * Phones and tablets get a menu button that slides the sidebar in.
 */
const EASE = "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]";

export function AdminShell({ children }: { children: ReactNode }) {
  const adminMe = useAdminMe();
  const { role } = useAdminRole();
  const path = usePathname();
  const page = adminPageAt(path);
  const closed = !!page?.for && !page.for.includes(role);
  // The Overview greets you with its own heading; every other page's name
  // in the top bar is the page heading.
  const PageName = path === "/admin" ? "p" : "h1";
  const on = (href: string) =>
    href === "/admin"
      ? path === href
      : path === href || path.startsWith(`${href}/`);
  const collapsed = useSidebarCollapsed();
  const [drawer, setDrawer] = useState(false);
  const folded = collapsed && !drawer;
  useDashboardTheme();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Ctrl/⌘ + B folds and unfolds the sidebar.
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebarCollapsed(!collapsed);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [collapsed]);

  return (
    <div data-admin className="dash flex min-h-dvh">
      {drawer && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setDrawer(false)}
          className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[6px] lg:hidden"
        />
      )}

      <aside
        onClick={(e) => {
          if (drawer && (e.target as HTMLElement).closest("a"))
            setDrawer(false);
        }}
        className={cn(
          "h-dvh shrink-0 flex-col bg-(--chrome) transition-[width]",
          EASE,
          drawer
            ? "fixed inset-y-0 left-0 z-50 flex w-[18.5rem] shadow-[0_0_40px_rgb(0_0_0/0.25)]"
            : cn(
                "sticky top-0 z-40 hidden lg:flex",
                folded ? "w-20" : "w-[18.5rem]",
              ),
        )}
      >
        <div
          className={cn(
            "flex shrink-0 items-center bg-(--chrome)",
            folded ? "justify-center" : "justify-between pr-4 pl-6",
            "h-[4.5rem]",
          )}
        >
          <Link href="/admin" aria-label="Admin overview">
            {folded ? (
              <Image
                src="/brand/ftm-mark.png"
                alt="Follow The Money admin"
                width={790}
                height={731}
                priority
                className="h-10 w-auto"
              />
            ) : (
              <>
                <Image
                  src="/brand/ftm-logo.png"
                  alt="Follow The Money admin"
                  width={2442}
                  height={814}
                  priority
                  className="logo-on-light h-12 w-auto"
                />
                <Image
                  src="/brand/ftm-logo-white.png"
                  alt=""
                  width={2442}
                  height={814}
                  className="logo-on-dark h-12 w-auto"
                />
              </>
            )}
          </Link>
          {/* Phones and tablets: close the slide-in menu. */}
          {drawer && (
            <FoldButton collapsed={false} onClick={() => setDrawer(false)} />
          )}
        </div>

        <div
          className={cn(
            "min-h-0 flex-1 space-y-3 px-4 pt-7 pb-6",
            folded
              ? "overflow-visible"
              : "[scrollbar-width:thin] overflow-y-auto",
          )}
        >
          <nav aria-label="Admin">
            {navFor(role).map((section, s) => (
              <div key={s} className={cn(s > 0 && "mt-5")}>
                {section.title && !folded && (
                  <p className="px-3 pt-1 pb-2 text-[0.6875rem] font-semibold tracking-wider text-foreground/55 uppercase">
                    {section.title}
                  </p>
                )}
                <ul className="space-y-1">
                  {section.items.map(({ href, label, icon: Glyph }) => {
                    const here = on(href);
                    return (
                      <li key={href}>
                        <Tip label={label} show={folded}>
                          <Link
                            href={href}
                            aria-current={here ? "page" : undefined}
                            aria-label={folded ? label : undefined}
                            className={cn(
                              "relative flex h-11 items-center gap-3 overflow-hidden rounded-[7px] text-[0.9375rem] transition-colors",
                              folded ? "justify-center" : "px-3",
                              here
                                ? "bg-(--nav-on-bg) font-semibold text-(--nav-on-ink) [--icon-knock:var(--nav-knock)]"
                                : "text-foreground/80 hover:bg-(--hover) hover:text-foreground",
                            )}
                          >
                            <Glyph active={here} className="size-5 shrink-0" />
                            {!folded && (
                              <span className="flex-1 truncate">{label}</span>
                            )}
                          </Link>
                        </Tip>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </aside>

      <div className="relative min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[4.5rem] items-center gap-1.5 bg-(--chrome) pr-5 pl-3 lg:pr-7 lg:pl-4">
          {/* Computers: fold or open the sidebar (also Ctrl/⌘ + B). */}
          <div className="hidden lg:block">
            <FoldButton
              collapsed={collapsed}
              onClick={() => setSidebarCollapsed(!collapsed)}
            />
          </div>
          {/* Phones and tablets: the menu. */}
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[7px] text-foreground/70 hover:bg-(--hover) lg:hidden"
          >
            <SidebarIcon collapsed className="size-5" />
          </button>

          {/* Where you are: the menu section, then the page's name. The
              Overview has its own greeting as the main heading. */}
          <div className="mr-auto flex min-w-0 items-center gap-3 pl-1.5 lg:pl-3">
            <span
              aria-hidden
              className="hidden h-6 w-px bg-(--line) lg:block"
            />
            {ADMIN_SECTIONS[path] && (
              <>
                <span className="hidden truncate text-sm text-muted md:block">
                  {ADMIN_SECTIONS[path]}
                </span>
                <span
                  aria-hidden
                  className="hidden text-sm text-foreground/25 md:block"
                >
                  /
                </span>
              </>
            )}
            <PageName className="truncate font-(family-name:--font-heading) text-lg font-bold tracking-[-0.01em] text-foreground lg:text-xl">
              {ADMIN_PAGES[path] ?? "Admin"}
            </PageName>
          </div>

          <ThemeToggle />
          {/* You: your photo and your name and role, together in one
              dotted pill (the dashboard's dotted ring, stretched). It turns
              full red on My account or on hover. */}
          <Link
            href="/admin/account"
            aria-current={on("/admin/account") ? "page" : undefined}
            className={cn(
              "ml-2 flex items-center gap-2.5 rounded-full border-2 border-dotted p-[3px] transition-colors sm:pr-4",
              on("/admin/account")
                ? "border-primary"
                : "border-primary/45 hover:border-primary",
            )}
          >
            <Avatar person={adminMe} size="sm" />
            <span className="hidden min-w-0 text-left leading-tight sm:block">
              <span className="block truncate text-[0.8125rem] font-semibold text-foreground">
                {adminMe.name}
              </span>
              <span className="block truncate text-[0.6875rem] text-muted">
                {adminMe.role}
              </span>
            </span>
          </Link>
        </header>

        <main className="pb-10">
          {page?.sample && (
            <p
              role="note"
              className="mx-3 mt-4 rounded-[7px] bg-(--tag-amber) px-4 py-3 text-[0.8125rem] font-medium text-(--tag-amber-ink)"
            >
              This page isn&apos;t connected yet. What it shows is made up, and
              nothing you change here is saved.
            </p>
          )}
          {closed ? (
            <div className="mx-3 mt-4 rounded-[7px] bg-(--card) px-6 py-16 text-center">
              <h2 className="text-base font-semibold text-foreground">
                This page is for{" "}
                {page.for?.length === 1 ? "super admins" : "admins"}
              </h2>
              <p className="mt-1 text-[0.8125rem] text-muted">
                Ask a super admin if you need to use it.
              </p>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
