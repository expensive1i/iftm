"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { CodeStep } from "@/components/auth/code-step";
import { MfaStep } from "@/components/auth/mfa-step";
import {
  activateAccount,
  call,
  login,
  resendActivationCode,
  type Failure,
  type MfaChallenge,
} from "@/lib/api";
import { afterSignIn } from "@/lib/auth/account";
import { restoreSession, startSession, useSession } from "@/lib/auth/session";

/*
 * Signing in, from the password to the first page, for the log-in and
 * sign-up forms. Show `screen` instead of the form whenever there is one:
 * the API may first want the code it emailed to a new account, or a second
 * step. Someone already signed in goes straight through.
 */
type Login = { email: string; password: string };
type Stage =
  | { at: "form" }
  | ({ at: "activate" } & Login)
  | { at: "mfa"; challenge: MfaChallenge };

const FORM: Stage = { at: "form" };

export function useSignIn({ onSignedIn }: { onSignedIn?: () => void } = {}) {
  const router = useRouter();
  const session = useSession();
  const [stage, setStage] = useState<Stage>(FORM);

  useEffect(() => void restoreSession(), []);
  useEffect(() => {
    if (session.status === "in") router.replace(afterSignIn(session.user));
  }, [session, router]);

  /** Returns the failure to show, or nothing when it moved on. */
  async function signIn(who: Login): Promise<Failure | void> {
    const r = await call(login({ body: who }));
    if (!r.ok) return r;
    const { data } = r.body;
    if ("unverified" in data) setStage({ at: "activate", ...who });
    else if ("mfa_required" in data) setStage({ at: "mfa", challenge: data });
    else {
      startSession(data);
      onSignedIn?.();
    }
  }

  const back = () => setStage(FORM);
  let screen: ReactNode = null;

  if (stage.at === "activate") {
    const { email, password } = stage;
    screen = (
      <CodeStep
        title="Confirm your email"
        intro={
          <>
            We sent a code to{" "}
            <strong className="font-semibold text-foreground">{email}</strong>.
            Enter it to open your account.
          </>
        }
        minLength={4}
        submit="Confirm"
        onSubmit={async (activation_code) => {
          const r = await call(
            activateAccount({ body: { email, activation_code } }),
          );
          if (!r.ok) return r;
          const failed = await signIn({ email, password });
          // Signed in: forget the password and the code screen.
          if (!failed) setStage((x) => (x.at === "activate" ? FORM : x));
          // The account is open; only signing in is left to do.
          if (failed) {
            back();
            router.push("/login");
          }
        }}
        onResend={() => call(resendActivationCode({ body: { email } }))}
        onBack={back}
      />
    );
  } else if (stage.at === "mfa") {
    screen = (
      <MfaStep
        challenge={stage.challenge}
        onDone={(s) => {
          startSession(s);
          onSignedIn?.();
          back();
        }}
        onBack={back}
      />
    );
  }

  return {
    screen,
    signIn,
    /** Ask for the emailed code, right after signing up. */
    confirmEmail: (who: Login) => setStage({ at: "activate", ...who }),
  };
}
