"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { Button, ButtonLink } from "@/components/dashboard/kit/button";
import { isStaff } from "@/lib/auth/account";
import { restoreSession, signOut, useSession } from "@/lib/auth/session";

/** Pages in the dashboard that anyone may read without an account: the
    campaigns, published reports, and a post someone shared a link to. */
const OPEN =
  /^\/(campaigns(\/(?!new$)[^/]+)?|posts\/[^/]+|smart-report\/published)$/;

/**
 * Shows the pages inside only to people who are signed in (and, with
 * `staff`, only to the team); everyone else goes to log in and comes back
 * to the same page afterwards. This decides what to show, not who may do
 * what: the API checks every request itself.
 */
export function RequireSession({
  staff,
  children,
}: {
  staff?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const path = usePathname();
  const session = useSession();
  const open = !staff && OPEN.test(path);
  const away = session.status === "out" && !open;

  useEffect(() => void restoreSession(), []);
  useEffect(() => {
    if (!away) return;
    router.replace(
      `/login?next=${encodeURIComponent(path + window.location.search)}`,
    );
  }, [away, path, router]);

  if (open) return children;
  if (session.status === "error")
    return (
      <Notice title="We can’t connect right now">
        <p>Check your internet, then try again.</p>
        <Button onClick={() => void restoreSession()}>Try again</Button>
      </Notice>
    );
  if (session.status !== "in") return <Notice />;
  if (staff && session.user && !isStaff(session.user))
    return (
      <Notice title="This area is for the team">
        <p>Your account can’t open the admin.</p>
        <div className="flex gap-2">
          <ButtonLink href="/feed">Go to your feed</ButtonLink>
          <Button variant="outline" onClick={() => void signOut()}>
            Log out
          </Button>
        </div>
      </Notice>
    );
  return children;
}

/** The logo in the middle of an empty page, with a message if there is one. */
function Notice({ title, children }: { title?: string; children?: ReactNode }) {
  return (
    <div
      role="status"
      className="dash flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center text-sm text-muted"
    >
      <Image
        src="/brand/ftm-mark.png"
        alt={title ? "" : "Loading"}
        width={790}
        height={731}
        priority
        className={title ? "h-12 w-auto" : "h-12 w-auto animate-pulse"}
      />
      {title && (
        <h1 className="mt-2 text-lg font-semibold text-foreground">{title}</h1>
      )}
      {children}
    </div>
  );
}
