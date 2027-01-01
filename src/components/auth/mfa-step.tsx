"use client";

import { Check, Copy } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

import {
  AuthHeading,
  FormError,
  SubmitButton,
  TextButton,
} from "@/components/auth/auth-ui";
import { CodeStep } from "@/components/auth/code-step";
import { CheckboxField } from "@/components/ui/text-field";
import {
  call,
  resendMfaCode,
  setupMfa,
  verifyMfa,
  type MfaChallenge,
  type MfaSetup,
  type Session,
} from "@/lib/api";

/*
 * The second step of signing in, when the API asks for one:
 *   - "email": a code it sent by email
 *   - "totp": the code in the person's authenticator app
 *   - "totp_setup": first time, so they connect an app by scanning a QR code
 *     (drawn here; the secret never goes to another service)
 * After setting up an app they get recovery codes, shown only once, so we
 * hold them here until they say the codes are saved.
 */
export function MfaStep({
  challenge,
  onDone,
  onBack,
}: {
  challenge: MfaChallenge;
  onDone: (s: Session) => void;
  onBack: () => void;
}) {
  const { mfa_token, method } = challenge;
  const [recovery, setRecovery] = useState(false);
  const [setup, setSetup] = useState<MfaSetup | null>(null);
  const [problem, setProblem] = useState<string>();
  const [saved, setSaved] = useState<Session | null>(null);

  useEffect(() => {
    if (method !== "totp_setup") return;
    let live = true;
    void call(setupMfa({ body: { mfa_token } })).then((r) => {
      if (!live) return;
      if (r.ok) setSetup(r.body.data);
      else setProblem(r.message);
    });
    return () => {
      live = false;
    };
  }, [method, mfa_token]);

  if (saved)
    return (
      <RecoveryCodes
        codes={saved.recovery_codes ?? []}
        onDone={() => onDone(saved)}
      />
    );

  const verify = async (code: string) => {
    const r = await call(
      verifyMfa({
        body: {
          mfa_token,
          ...(recovery ? { recovery_code: code } : { code }),
        },
      }),
    );
    if (!r.ok) return r;
    if (r.body.data.recovery_codes?.length) setSaved(r.body.data);
    else onDone(r.body.data);
  };

  if (method === "email")
    return (
      <CodeStep
        title="Check your email"
        intro="We sent you a 6-digit code to finish signing in."
        submit="Sign in"
        onSubmit={verify}
        onResend={() => call(resendMfaCode({ body: { mfa_token } }))}
        onBack={onBack}
      />
    );

  if (method === "totp_setup")
    return (
      <CodeStep
        title="Protect your account"
        intro="Your role needs a second step to sign in. Scan this with an authenticator app, then enter the code it shows."
        submit="Turn on and sign in"
        onSubmit={verify}
        onBack={onBack}
      >
        <FormError>{problem}</FormError>
        {!problem && (
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <span className="grid size-40 shrink-0 place-items-center rounded-[0.625rem] border-[1.5px] border-foreground/15 bg-white">
              {setup && (
                <QRCodeSVG
                  value={setup.otpauth_url}
                  size={136}
                  title="QR code for your authenticator app"
                />
              )}
            </span>
            <div className="min-w-0 text-sm/6 text-muted">
              Google Authenticator, Microsoft Authenticator and Authy all work.
              Can’t scan? Type this key into the app:
              <code className="mt-1.5 block font-semibold break-all text-foreground">
                {setup?.secret.match(/.{1,4}/g)?.join(" ") ?? "Loading…"}
              </code>
            </div>
          </div>
        )}
      </CodeStep>
    );

  return (
    <CodeStep
      // A fresh field when switching between the two kinds of code
      key={recovery ? "recovery" : "app"}
      title={recovery ? "Use a recovery code" : "Enter your code"}
      intro={
        recovery
          ? "Enter one of the codes you saved when you set up your app. Each works once."
          : "Open your authenticator app and enter the 6-digit code."
      }
      recovery={recovery}
      submit="Sign in"
      onSubmit={verify}
      onBack={onBack}
      footer={
        <TextButton onClick={() => setRecovery((r) => !r)}>
          {recovery
            ? "Use your app instead"
            : "Lost your phone? Use a recovery code"}
        </TextButton>
      }
    />
  );
}

/** The one-time list of recovery codes, with copy and "I've saved them". */
function RecoveryCodes({
  codes,
  onDone,
}: {
  codes: string[];
  onDone: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [ok, setOk] = useState(false);
  const [error, setError] = useState<string>();

  return (
    <div>
      <AuthHeading title="Save your recovery codes" size="sm">
        If you lose your phone, these get you back in. Each works once, and we
        won’t show them again.
      </AuthHeading>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) onDone();
          else setError("Please save your codes first.");
        }}
        className="mt-8 space-y-5"
      >
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2 rounded-[0.625rem] border-[1.5px] border-foreground/15 bg-white p-5 text-center font-mono text-[0.9375rem] text-foreground">
          {codes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <TextButton
          className="inline-flex items-center gap-1.5"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(codes.join("\n"));
              setCopied(true);
            } catch {
              setError("Couldn’t copy. Please write them down.");
            }
          }}
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? "Copied" : "Copy codes"}
        </TextButton>
        <CheckboxField
          label="I’ve saved these somewhere safe"
          checked={ok}
          onChange={(e) => {
            setOk(e.target.checked);
            setError(undefined);
          }}
          error={error}
        />
        <SubmitButton>Continue</SubmitButton>
      </form>
    </div>
  );
}
