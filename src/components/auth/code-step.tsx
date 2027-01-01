"use client";

import { useEffect, useState, type ReactNode } from "react";

import {
  AuthHeading,
  BackToLogin,
  FormError,
  SubmitButton,
  TextButton,
} from "@/components/auth/auth-ui";
import { TextField } from "@/components/ui/text-field";
import type { Failure, Result } from "@/lib/api";

/** Digits only, as many as a code has. */
export const cleanCode = (s: string) => s.replace(/\D/g, "").slice(0, 6);

/** "Send a new code", which waits 30 seconds between sends. */
export function ResendCode({
  onResend,
}: {
  onResend: () => Promise<Result<unknown>>;
}) {
  const [wait, setWait] = useState(30);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  return (
    <p className="text-sm text-muted" aria-live="polite">
      {note || "Didn’t get it?"}{" "}
      <TextButton
        disabled={wait > 0}
        onClick={async () => {
          setWait(30);
          setNote("Sending…");
          const r = await onResend();
          setNote(r.ok ? "We sent a new code." : r.message);
        }}
      >
        {wait > 0 ? `Send again in ${wait}s` : "Send a new code"}
      </TextButton>
    </p>
  );
}

/**
 * A step that asks for a code: from an email, an authenticator app, or (with
 * `recovery`) one of the person's recovery codes.
 */
export function CodeStep({
  title,
  intro,
  children,
  recovery,
  minLength = 6,
  submit,
  onSubmit,
  onResend,
  onBack,
  footer,
}: {
  title: string;
  intro: ReactNode;
  /** Shown above the code, e.g. a QR code to scan. */
  children?: ReactNode;
  recovery?: boolean;
  minLength?: number;
  submit: string;
  /** Return the failure to show, or nothing when it worked. */
  onSubmit: (code: string) => Promise<Failure | void>;
  onResend?: () => Promise<Result<unknown>>;
  onBack: () => void;
  footer?: ReactNode;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function send(ev: React.FormEvent) {
    ev.preventDefault();
    const good = recovery
      ? /^[a-f0-9]{5}-?[a-f0-9]{5}$/i.test(code.trim())
      : code.length >= minLength;
    if (!good)
      return setError(
        recovery
          ? "Recovery codes look like a1b2c-3d4e5."
          : "Please enter the full code.",
      );
    setBusy(true);
    setProblem(undefined);
    const failed = await onSubmit(code.trim());
    setBusy(false);
    if (failed) setProblem(failed.message);
  }

  return (
    <div>
      <AuthHeading title={title} size="sm">
        {intro}
      </AuthHeading>
      <form noValidate onSubmit={send} className="mt-8 space-y-5">
        <FormError>{problem}</FormError>
        {children}
        <TextField
          label={recovery ? "Recovery code" : "Code"}
          autoFocus
          autoComplete="one-time-code"
          inputMode={recovery ? "text" : "numeric"}
          value={code}
          onChange={(e) => {
            setCode(recovery ? e.target.value : cleanCode(e.target.value));
            setError(undefined);
          }}
          error={error}
        />
        <SubmitButton busy={busy && "Checking…"}>{submit}</SubmitButton>
        {onResend && <ResendCode onResend={onResend} />}
        {footer}
      </form>
      <BackToLogin onClick={onBack} />
    </div>
  );
}
