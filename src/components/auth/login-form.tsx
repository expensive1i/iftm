"use client";

import { Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

import {
  AuthHeading,
  FormError,
  SubmitButton,
} from "@/components/auth/auth-ui";
import { SwitchLink } from "@/components/auth/switch-link";
import { useSignIn } from "@/components/auth/use-sign-in";
import { PasswordField, TextField } from "@/components/ui/text-field";
import { isEmail } from "@/lib/utils";

/** "Good morning / afternoon / evening", from the visitor's own clock. */
function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
const noSubscribe = () => () => {};

/** Each block rises in a little after the one before it. */
const rise = (i: number) => ({
  className: "ftm-rise",
  style: { animationDelay: `${i * 70}ms` },
});

/** Back here after setting a new password (/login?reset=1). */
const wasReset = () => new URLSearchParams(window.location.search).has("reset");

/**
 * Log in: email, password (with show/hide and a Caps Lock note), forgot
 * password. What happens next (an emailed code, a second step, then the
 * feed or the admin) is in useSignIn. The heading greets by time of day;
 * the server renders "Welcome back" and the browser swaps in the greeting,
 * so nothing reads the clock during prerender.
 */
export function LoginForm() {
  const hello = useSyncExternalStore(
    noSubscribe,
    greeting,
    () => "Welcome back",
  );
  const reset = useSyncExternalStore(noSubscribe, wasReset, () => false);
  const { screen, signIn } = useSignIn();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; pw?: string }>({});
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = {
      email: isEmail(email) ? undefined : "Please enter your email address.",
      pw: password ? undefined : "Please enter your password.",
    };
    setErrors(e);
    setProblem(undefined);
    if (e.email || e.pw)
      return document.getElementById(e.email ? "login" : "password")?.focus();
    setBusy(true);
    const failed = await signIn({ email: email.trim(), password });
    setBusy(false);
    if (failed) setProblem(failed.message);
    // Next keeps this page in memory after leaving it; the password isn't.
    else setPassword("");
  }

  if (screen) return screen;

  return (
    <div>
      <div {...rise(0)}>
        <AuthHeading title={hello}>
          {reset
            ? "Your password is changed. Log in with the new one."
            : "Welcome back. Log in to pick up where you left off."}
        </AuthHeading>
      </div>

      <form noValidate onSubmit={submit} className="mt-9 space-y-5">
        <div {...rise(1)}>
          <TextField
            id="login"
            label="Email address"
            type="email"
            autoComplete="username"
            leading={<Mail />}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((x) => ({ ...x, email: undefined }));
            }}
            error={errors.email}
          />
        </div>
        <div {...rise(2)}>
          <PasswordField
            id="password"
            label="Password"
            autoComplete="current-password"
            leading={<Lock />}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((x) => ({ ...x, pw: undefined }));
            }}
            error={errors.pw}
          />
        </div>
        <div {...rise(3)} className="ftm-rise text-right">
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <FormError>{problem}</FormError>
        <div {...rise(4)}>
          <SubmitButton busy={busy && "Signing in…"}>Log in</SubmitButton>
        </div>
      </form>

      <p
        {...rise(5)}
        className="ftm-rise mt-8 border-t border-foreground/10 pt-6 text-center text-[0.9375rem] text-muted"
      >
        New to iFollowTheMoney?{" "}
        <SwitchLink
          href="/register"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </SwitchLink>
      </p>
    </div>
  );
}
