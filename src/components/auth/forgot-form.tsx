"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  AuthHeading,
  BackToLogin,
  FormError,
  SubmitButton,
} from "@/components/auth/auth-ui";
import { cleanCode, ResendCode } from "@/components/auth/code-step";
import { PasswordField, TextField } from "@/components/ui/text-field";
import { call, forgotPassword, resetPassword } from "@/lib/api";
import { isEmail } from "@/lib/utils";

type Errors = { email?: string; code?: string; pw?: string; again?: string };

/**
 * Forgot password: first the account's email, then the code we sent there
 * with a new password. When it's changed, back to log in.
 */
export function ForgotForm() {
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);

  const ask = () => call(forgotPassword({ body: { email: email.trim() } }));

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const e: Errors = {};
    if (!sent) {
      if (!isEmail(email))
        e.email = "Please enter the email you signed up with.";
    } else {
      if (code.length < 4) e.code = "Please enter the full code.";
      if (pw.length < 8) e.pw = "Use at least 8 characters.";
      if (again !== pw || !again) e.again = "The passwords don’t match.";
    }
    setErrors(e);
    setProblem(undefined);
    if (Object.keys(e).length) return;

    setBusy(true);
    const r = sent
      ? await call(
          resetPassword({
            body: {
              email: email.trim(),
              reset_code: code,
              password: pw,
              password_confirmation: again,
            },
          }),
        )
      : await ask();
    setBusy(false);
    if (!r.ok) {
      setErrors({
        email: r.fields.email,
        code: r.fields.reset_code,
        pw: r.fields.password,
        again: r.fields.password_confirmation,
      });
      // A message by its field is enough.
      if (!Object.keys(r.fields).length) setProblem(r.message);
    } else if (sent) {
      // Next keeps this page in memory after leaving it, so start it afresh.
      setSent(false);
      setCode("");
      setPw("");
      setAgain("");
      router.push("/login?reset=1");
    } else setSent(true);
  }

  return (
    <div>
      <AuthHeading title={sent ? "Set a new password" : "Forgot your password"}>
        {sent ? (
          <>
            If{" "}
            <strong className="font-semibold text-foreground">
              {email.trim()}
            </strong>{" "}
            has an account, we sent it a code. Enter it with your new password.
          </>
        ) : (
          "Enter the email on your account and we’ll send you a code."
        )}
      </AuthHeading>

      <form noValidate onSubmit={submit} className="mt-9 space-y-5">
        {!sent ? (
          <TextField
            key="email"
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
        ) : (
          <>
            <TextField
              key="code"
              label="Code"
              autoFocus
              autoComplete="one-time-code"
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(cleanCode(e.target.value))}
              error={errors.code}
            />
            <PasswordField
              label="New password"
              meter
              autoComplete="new-password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              error={errors.pw}
            />
            <PasswordField
              label="New password again"
              autoComplete="new-password"
              value={again}
              onChange={(e) => setAgain(e.target.value)}
              error={errors.again}
            />
          </>
        )}
        <FormError>{problem}</FormError>
        <SubmitButton busy={busy && (sent ? "Saving…" : "Sending…")}>
          {sent ? "Change password" : "Send code"}
        </SubmitButton>
        {sent && <ResendCode onResend={ask} />}
      </form>

      <BackToLogin />
    </div>
  );
}
