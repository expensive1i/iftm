"use client";

import { useEffect, useState } from "react";

import { AdminPage, useConfirm, When } from "@/components/admin/ui";
import { Avatar } from "@/components/dashboard/avatar";
import { FormSection, Input } from "@/components/dashboard/form-bits";
import { Button } from "@/components/dashboard/kit/button";
import { useToast } from "@/components/dashboard/toast";
import { useAdminMe } from "@/lib/admin/me";
import {
  call,
  changePassword,
  getMfaStatus,
  listSessions,
  logoutAllDevices,
  revokeSession,
  updateMe,
  type Failure,
  type LoginSession,
  type Me,
  type MfaStatus,
} from "@/lib/api";
import {
  setAccessToken,
  setUser,
  signOut,
  useSession,
} from "@/lib/auth/session";

/*
 * My account: the signed-in admin's own details, password, two-step sign
 * in and where they're signed in.
 */
export function AccountPage() {
  const [toast, show] = useToast();
  const [confirm, ask] = useConfirm();
  const session = useSession();
  const user = session.status === "in" ? session.user : null;

  return (
    <AdminPage
      title="My account"
      description="Your own details and sign-in."
      action={
        <Button variant="outline" onClick={() => void signOut()}>
          Log out
        </Button>
      }
    >
      <div className="space-y-3">
        <YourDetails key={user?.id} user={user} show={show} />
        <Password show={show} />
        <TwoStep />
        <Devices show={show} ask={ask} />
      </div>
      {toast}
      {confirm}
    </AdminPage>
  );
}

type Show = ReturnType<typeof useToast>[1];
type Ask = ReturnType<typeof useConfirm>[1];

function YourDetails({ user, show }: { user: Me | null; show: Show }) {
  const me = useAdminMe();
  const [v, setV] = useState({
    first_name: user?.first_name ?? "",
    last_name: user?.last_name ?? "",
    email: user?.email ?? "",
  });
  const [failed, setFailed] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);
  const field = (k: keyof typeof v) => ({
    value: v[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setV({ ...v, [k]: e.target.value }),
    error: failed?.fields[k],
  });

  return (
    <FormSection step={1} title="Your details">
      <div className="flex items-center gap-4">
        <Avatar person={me} size="lg" />
        <div>
          <p className="text-sm font-semibold text-foreground">{me.name}</p>
          <p className="text-xs text-muted">{me.role}</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="First name" {...field("first_name")} />
        <Input label="Last name" {...field("last_name")} />
      </div>
      <Input
        label="Email"
        type="email"
        hint="If you change it, we'll ask you to confirm the new address."
        {...field("email")}
      />
      <Problem failed={failed} />
      <div className="flex justify-end">
        <Button
          disabled={busy || !v.first_name.trim() || !v.last_name.trim()}
          onClick={async () => {
            setBusy(true);
            const r = await call(
              updateMe({
                body: {
                  first_name: v.first_name.trim(),
                  last_name: v.last_name.trim(),
                  // Only when changed: a new address has to be confirmed.
                  ...(v.email.trim() !== user?.email && {
                    email: v.email.trim(),
                  }),
                },
              }),
            );
            setBusy(false);
            setFailed(r.ok ? null : r);
            if (!r.ok) return;
            setUser(r.body.data);
            show("Details saved");
          }}
        >
          {busy ? "Saving…" : "Save"}
        </Button>
      </div>
    </FormSection>
  );
}

function Password({ show }: { show: Show }) {
  const [pw, setPw] = useState({ now: "", next: "", again: "" });
  const [failed, setFailed] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <FormSection step={2} title="Password">
      <Input
        label="Current password"
        type="password"
        autoComplete="current-password"
        value={pw.now}
        onChange={(e) => setPw({ ...pw, now: e.target.value })}
        error={failed?.fields.current_password}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          value={pw.next}
          onChange={(e) => setPw({ ...pw, next: e.target.value })}
          error={failed?.fields.password}
        />
        <Input
          label="New password again"
          type="password"
          autoComplete="new-password"
          error={
            pw.again && pw.next !== pw.again
              ? "The two new passwords don't match"
              : undefined
          }
          value={pw.again}
          onChange={(e) => setPw({ ...pw, again: e.target.value })}
        />
      </div>
      <Problem failed={failed} />
      <div className="flex justify-end">
        <Button
          disabled={
            busy || !pw.now || pw.next.length < 8 || pw.next !== pw.again
          }
          onClick={async () => {
            setBusy(true);
            const r = await call(
              changePassword({
                body: {
                  current_password: pw.now,
                  password: pw.next,
                  password_confirmation: pw.again,
                },
              }),
            );
            setBusy(false);
            setFailed(r.ok ? null : r);
            if (!r.ok) return;
            setAccessToken(r.body.data.access_token);
            setPw({ now: "", next: "", again: "" });
            show("Password changed");
          }}
        >
          {busy ? "Changing…" : "Change password"}
        </Button>
      </div>
    </FormSection>
  );
}

/** Set up at sign-in, so here it only says how things stand. */
function TwoStep() {
  const [status, setStatus] = useState<MfaStatus | Failure | null>(null);
  useEffect(() => {
    void call(getMfaStatus()).then((r) => setStatus(r.ok ? r.body.data : r));
  }, []);

  return (
    <FormSection
      step={3}
      title="Two-step sign in"
      description="A code as well as your password."
    >
      {status && "ok" in status ? (
        <Problem failed={status} />
      ) : (
        <p className="text-[0.8125rem] text-foreground/80">
          {!status
            ? "Checking…"
            : status.totp_enabled
              ? `On, with your authenticator app. ${status.recovery_codes_left} recovery codes left.`
              : "You haven't connected an authenticator app."}
        </p>
      )}
    </FormSection>
  );
}

function Devices({ show, ask }: { show: Show; ask: Ask }) {
  const [list, setList] = useState<LoginSession[] | Failure | null>(null);
  useEffect(() => {
    void call(listSessions()).then((r) => setList(r.ok ? r.body.data : r));
  }, []);

  return (
    <FormSection step={4} title="Where you're signed in">
      {!list && <p className="text-[0.8125rem] text-muted">Checking…</p>}
      {list && !Array.isArray(list) && <Problem failed={list} />}
      {Array.isArray(list) && (
        <ul className="divide-y divide-(--line)">
          {list.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-[0.8125rem] font-semibold text-foreground">
                  {device(s.user_agent)}
                </span>
                <span className="block text-[0.6875rem] text-muted">
                  {s.ip_address && `${s.ip_address} · `}last used{" "}
                  <When iso={s.last_used_at} />
                </span>
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  const r = await call(revokeSession({ path: { id: s.id } }));
                  if (!r.ok) return show(r.message);
                  setList(list.filter((x) => x.id !== s.id));
                  show("Signed out there");
                }}
              >
                Sign out
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() =>
            ask(
              "Sign out everywhere?",
              async () => {
                const r = await call(logoutAllDevices());
                if (r.ok) void signOut();
                else show(r.message);
              },
              {
                body: "You'll be signed out on every device, including this one.",
                yes: "Sign out everywhere",
              },
            )
          }
        >
          Sign out everywhere
        </Button>
      </div>
    </FormSection>
  );
}

function Problem({ failed }: { failed: Failure | null }) {
  return failed ? (
    <p role="alert" className="text-[0.8125rem] text-primary">
      {failed.message}
    </p>
  ) : null;
}

/** "Chrome on Windows", from what the browser says about itself. */
function device(agent: string | null) {
  if (!agent) return "Unknown device";
  const pick = (names: [RegExp, string][]) =>
    names.find(([r]) => r.test(agent))?.[1];
  const browser = pick([
    [/Edg/, "Edge"],
    [/OPR/, "Opera"],
    [/Firefox|FxiOS/, "Firefox"],
    [/Chrome|CriOS/, "Chrome"],
    [/Safari/, "Safari"],
  ]);
  const system = pick([
    [/iPhone/, "iPhone"],
    [/iPad/, "iPad"],
    [/Android/, "Android"],
    [/Windows/, "Windows"],
    [/Mac OS/, "Mac"],
    [/Linux/, "Linux"],
  ]);
  return [browser, system].filter(Boolean).join(" on ") || "Unknown device";
}
