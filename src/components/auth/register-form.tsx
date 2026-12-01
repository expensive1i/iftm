"use client";

import gsap from "gsap";
import { Camera, Check, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { AuthHeading, NotConnected } from "@/components/auth/auth-ui";
import { setRegisterStep } from "@/components/auth/register-step";
import { OfficeIcon, PeopleIcon } from "@/components/contact/contact-icons";
import { CountryField } from "@/components/ui/country-field";
import {
  CheckboxField,
  PasswordField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/text-field";
import { languages } from "@/config/navigation";
import { cn } from "@/lib/utils";

/*
 * Create an account in four steps, following the platform's own sign-up
 * (ifollowthemoney.org/register): account type → your details → where you
 * are → secure your account. Each step checks its own fields before moving
 * on; Back keeps what was entered. A stepper at the top shows progress: a
 * red line fills between the steps and finished steps get a tick.
 */

const STEPS = [
  {
    title: "Account",
    heading: "Choose your account",
    line: "Are you joining as yourself or for an organisation?",
  },
  {
    title: "Details",
    heading: "Tell us about you",
    line: "This is how others will see you on iFollowTheMoney.",
  },
  {
    title: "Location",
    heading: "Where are you?",
    line: "So we can show you the projects and campaigns near you.",
  },
  {
    title: "Security",
    heading: "Secure your account",
    line: "Choose a strong password to protect your account.",
  },
];

const ORG_TYPES = [
  "Non-governmental organisation",
  "Community-based organisation",
  "Media",
  "Academic or research",
  "Government agency",
  "Other",
].map((t) => ({ value: t, label: t }));

const GENDERS = ["Female", "Male"].map((g) => ({ value: g, label: g }));

const LANGS = languages.map((l) => ({ value: l.code, label: l.label }));

type Kind = "personal" | "organisation";
type Values = {
  kind: Kind | "";
  first: string;
  last: string;
  org: string;
  orgType: string;
  email: string;
  phone: string;
  gender: string;
  country: string;
  region: string;
  district: string;
  language: string;
  password: string;
  confirm: string;
  bio: string;
  terms: boolean;
};
type Errors = Partial<Record<keyof Values, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function check(step: number, v: Values): Errors {
  const e: Errors = {};
  if (step === 0 && !v.kind) e.kind = "Please choose an account type.";
  if (step === 1) {
    if (v.kind === "organisation") {
      if (!v.org.trim()) e.org = "Please add the organisation’s name.";
      if (!v.orgType) e.orgType = "Please choose a type.";
    }
    if (!v.first.trim()) e.first = "Please add your first name.";
    if (!v.last.trim()) e.last = "Please add your last name.";
    if (!EMAIL.test(v.email.trim()))
      e.email = "Please add a valid email address.";
    if (v.kind === "personal" && !v.gender) e.gender = "Please choose one.";
  }
  if (step === 2) {
    if (!v.country) e.country = "Please choose your country.";
    if (!v.region.trim()) e.region = "Please add your state or region.";
    if (!v.district.trim()) e.district = "Please add your district or LGA.";
    if (!v.language) e.language = "Please choose a language.";
  }
  if (step === 3) {
    if (v.password.length < 8) e.password = "Use at least 8 characters.";
    if (!v.confirm || v.confirm !== v.password)
      e.confirm = "The passwords don’t match.";
    if (!v.terms) e.terms = "Please accept the terms to continue.";
  }
  return e;
}

export function RegisterForm() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [photo, setPhoto] = useState<string | null>(null);
  const [v, setV] = useState<Values>({
    kind: "",
    first: "",
    last: "",
    org: "",
    orgType: "",
    email: "",
    phone: "",
    gender: "",
    country: "NG",
    region: "",
    district: "",
    language: "en",
    password: "",
    confirm: "",
    bio: "",
    terms: false,
  });
  const top = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const prevStep = useRef(0);

  // Slide each step in from the side it comes from (forward from the
  // right, back from the left)
  useEffect(() => {
    const el = stage.current;
    const dir = step >= prevStep.current ? 1 : -1;
    const first = step === prevStep.current;
    prevStep.current = step;
    if (!el || first) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      el.children,
      { x: 36 * dir, autoAlpha: 0 },
      {
        x: 0,
        autoAlpha: 1,
        duration: 0.55,
        ease: "power3.out",
        stagger: 0.05,
        clearProps: "transform,opacity,visibility",
      },
    );
  }, [step]);

  // Free the photo preview when it changes or the form unmounts
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo);
    },
    [photo],
  );

  // Let the right-hand panel slide along; reset when leaving the page
  useEffect(() => setRegisterStep(step), [step]);
  useEffect(() => () => setRegisterStep(0), []);

  const put = <K extends keyof Values>(k: K, value: Values[K]) => {
    setV((s) => ({ ...s, [k]: value }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const text =
    (k: keyof Values) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) =>
      put(k, e.target.value as never);

  function next(ev: React.FormEvent) {
    ev.preventDefault();
    const e = check(step, v);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document
        .querySelector<HTMLElement>(
          `[data-field="${first}"] input, [data-field="${first}"] select, [data-field="${first}"] button`,
        )
        ?.focus();
      return;
    }
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      setDone(true);
    }
  }

  const s = STEPS[step];

  return (
    <div ref={top} data-wide className="scroll-mt-6">
      {/* Progress, straight on the page: which step you're on and what's
          next, then a four-part bar with every step's name; finished steps
          fill red and get a tick. */}
      <div className="mb-10">
        <div
          className="flex items-baseline justify-between gap-4"
          aria-live="polite"
        >
          <p className="text-sm text-muted">
            Step {step + 1} of {STEPS.length}
            <span className="mx-2 text-foreground/25">·</span>
            <span className="font-semibold text-foreground">{s.title}</span>
          </p>
          <p className="text-xs text-muted">
            {step < STEPS.length - 1
              ? `Next: ${STEPS[step + 1].title}`
              : "Last step"}
          </p>
        </div>
        <ol className="mt-3 grid grid-cols-4 gap-2" aria-label="Sign-up steps">
          {STEPS.map((st, i) => {
            const state = i < step ? "done" : i === step ? "current" : "todo";
            return (
              <li
                key={st.title}
                aria-current={state === "current" ? "step" : undefined}
              >
                <span className="block h-1.5 overflow-hidden rounded-full bg-foreground/10">
                  <span
                    className="block h-full rounded-full bg-primary transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ width: state === "todo" ? "0%" : "100%" }}
                  />
                </span>
                <span
                  className={cn(
                    "mt-2 flex items-center gap-1.5 text-xs",
                    state === "todo"
                      ? "text-muted"
                      : "font-semibold text-foreground",
                  )}
                >
                  {state === "done" && (
                    <span className="grid size-4 shrink-0 place-items-center rounded-full bg-primary text-white">
                      <Check
                        aria-hidden
                        className="size-2.5"
                        strokeWidth={3.5}
                      />
                    </span>
                  )}
                  {st.title}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Heading; on the details step the optional photo sits beside it */}
      <div className="flex items-start justify-between gap-6">
        <AuthHeading title={s.heading} size="sm">
          {s.line}
        </AuthHeading>
        {step === 1 && (
          <label className="group flex shrink-0 cursor-pointer flex-col items-center gap-1.5">
            <span className="relative grid size-18 place-items-center overflow-hidden rounded-full border-[1.5px] border-dashed border-foreground/25 bg-white transition-colors group-hover:border-primary">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo}
                  alt="Your photo"
                  className="size-full object-cover"
                />
              ) : (
                <Camera
                  aria-hidden
                  className="size-6 text-muted group-hover:text-primary"
                />
              )}
            </span>
            <span className="text-[0.6875rem] font-semibold text-muted group-hover:text-primary">
              {photo ? "Change photo" : "Add photo"}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPhoto(URL.createObjectURL(f));
              }}
            />
          </label>
        )}
      </div>

      <form noValidate onSubmit={next} className="mt-8">
        <div ref={stage} className="space-y-5">
          {/* 1 — account type */}
          {step === 0 && (
            <div
              data-field="kind"
              role="radiogroup"
              aria-label="Account type"
              className="grid gap-3 sm:grid-cols-2"
            >
              {(
                [
                  [
                    "personal",
                    "Personal",
                    "For citizens tracking projects themselves.",
                    PeopleIcon,
                  ],
                  [
                    "organisation",
                    "Organisation",
                    "For NGOs, media and community groups.",
                    OfficeIcon,
                  ],
                ] as const
              ).map(([key, label, line, Icon]) => {
                const on = v.kind === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => put("kind", key)}
                    className={cn(
                      "relative flex h-full flex-col overflow-hidden rounded-[5px] border-[1.5px] p-5 text-left transition-[border-color,box-shadow,transform] duration-300",
                      on
                        ? "-translate-y-1 border-foreground bg-white shadow-[5px_6px_0_var(--foreground)]"
                        : "border-foreground/15 bg-white hover:border-foreground/40",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-4 right-4 grid size-5 place-items-center rounded-full border-[1.5px] transition-colors",
                        on
                          ? "border-primary bg-primary text-white"
                          : "border-foreground/25",
                      )}
                    >
                      {on && (
                        <Check
                          aria-hidden
                          className="size-3"
                          strokeWidth={3.5}
                        />
                      )}
                    </span>
                    {/* Soft red disc behind the icon, filling when chosen */}
                    <span
                      className={cn(
                        "grid size-16 place-items-center rounded-full transition-colors duration-300",
                        on ? "bg-primary/15" : "bg-[#FDF6F6]",
                      )}
                    >
                      <Icon className="size-11" />
                    </span>
                    <span className="mt-4 block text-base font-semibold text-foreground">
                      {label}
                    </span>
                    <span className="mt-1 block text-sm/5 text-muted">
                      {line}
                    </span>
                  </button>
                );
              })}
              {errors.kind && (
                <p className="text-[0.8125rem] text-primary sm:col-span-2">
                  {errors.kind}
                </p>
              )}
            </div>
          )}

          {/* 2 — details */}
          {step === 1 && (
            <>
              {v.kind === "organisation" && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div data-field="org">
                    <TextField
                      label="Organisation name"
                      required
                      value={v.org}
                      onChange={text("org")}
                      error={errors.org}
                    />
                  </div>
                  <div data-field="orgType">
                    <SelectField
                      label="Organisation type"
                      required
                      options={ORG_TYPES}
                      placeholderOption="Choose a type"
                      value={v.orgType}
                      onValueChange={(x) => put("orgType", x)}
                      error={errors.orgType}
                    />
                  </div>
                </div>
              )}
              <div className="grid gap-5 sm:grid-cols-2">
                <div data-field="first">
                  <TextField
                    label={
                      v.kind === "organisation"
                        ? "Contact first name"
                        : "First name"
                    }
                    required
                    autoComplete="given-name"
                    value={v.first}
                    onChange={text("first")}
                    error={errors.first}
                  />
                </div>
                <div data-field="last">
                  <TextField
                    label={
                      v.kind === "organisation"
                        ? "Contact last name"
                        : "Last name"
                    }
                    required
                    autoComplete="family-name"
                    value={v.last}
                    onChange={text("last")}
                    error={errors.last}
                  />
                </div>
              </div>
              {/* Organisations: email and phone side by side. People: email
                  on its own, then phone and gender. */}
              <div
                className={cn(
                  "grid gap-5",
                  v.kind === "organisation" && "sm:grid-cols-2",
                )}
              >
                <div data-field="email">
                  <TextField
                    label="Email address"
                    type="email"
                    required
                    autoComplete="email"
                    value={v.email}
                    onChange={text("email")}
                    error={errors.email}
                  />
                </div>
                {v.kind === "organisation" && (
                  <TextField
                    label="Phone (optional)"
                    type="tel"
                    autoComplete="tel"
                    value={v.phone}
                    onChange={text("phone")}
                  />
                )}
              </div>
              {v.kind === "personal" && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField
                    label="Phone (optional)"
                    type="tel"
                    autoComplete="tel"
                    value={v.phone}
                    onChange={text("phone")}
                  />
                  <div data-field="gender">
                    <SelectField
                      label="Gender"
                      required
                      options={GENDERS}
                      placeholderOption="Choose one"
                      value={v.gender}
                      onValueChange={(x) => put("gender", x)}
                      error={errors.gender}
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {/* 3 — location */}
          {step === 2 && (
            <>
              <div className="grid gap-5 sm:grid-cols-[1.4fr_1fr]">
                <div data-field="country">
                  <CountryField
                    label="Country"
                    required
                    value={v.country}
                    onChange={(c) => put("country", c)}
                    error={errors.country}
                  />
                </div>
                <div data-field="language">
                  <SelectField
                    label="Language"
                    required
                    options={LANGS}
                    value={v.language}
                    onValueChange={(x) => put("language", x)}
                    error={errors.language}
                  />
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div data-field="region">
                  <TextField
                    label="State or region"
                    required
                    value={v.region}
                    onChange={text("region")}
                    error={errors.region}
                  />
                </div>
                <div data-field="district">
                  <TextField
                    label="District or LGA"
                    required
                    value={v.district}
                    onChange={text("district")}
                    error={errors.district}
                  />
                </div>
              </div>
            </>
          )}

          {/* 4 — security */}
          {step === 3 && (
            <>
              <div data-field="password">
                <PasswordField
                  label="Password"
                  required
                  meter
                  autoComplete="new-password"
                  value={v.password}
                  onChange={text("password")}
                  error={errors.password}
                  hint="At least 8 characters. A mix of letters, numbers and symbols is stronger."
                />
              </div>
              <div data-field="confirm">
                <PasswordField
                  label="Confirm password"
                  required
                  autoComplete="new-password"
                  value={v.confirm}
                  onChange={text("confirm")}
                  error={errors.confirm}
                />
              </div>
              <TextAreaField
                label={
                  v.kind === "organisation"
                    ? "About the organisation (optional)"
                    : "A short profile (optional)"
                }
                rows={3}
                maxLength={500}
                value={v.bio}
                onChange={text("bio")}
              />
              <div data-field="terms">
                <CheckboxField
                  checked={v.terms}
                  onChange={(e) => put("terms", e.target.checked)}
                  error={errors.terms}
                  label={
                    <>
                      I accept the{" "}
                      <Link
                        href="/terms"
                        className="font-semibold text-primary underline-offset-4 hover:underline"
                      >
                        terms
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/privacy-policy"
                        className="font-semibold text-primary underline-offset-4 hover:underline"
                      >
                        privacy policy
                      </Link>
                      .
                    </>
                  }
                />
              </div>
              {done && (
                <NotConnected action="create your account" path="/register" />
              )}
            </>
          )}
        </div>

        {/* Navigation */}
        <div className="mt-8 flex gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setDone(false);
                setStep((x) => x - 1);
              }}
              aria-label="Back"
              className="grid size-13 shrink-0 place-items-center rounded-[0.625rem] border-[1.5px] border-foreground/20 bg-white text-foreground transition-colors hover:border-foreground/45"
            >
              <ChevronLeft aria-hidden className="size-5" />
            </button>
          )}
          <button
            type="submit"
            className="btn-sweep inline-flex h-13 flex-1 items-center justify-center gap-1.5 rounded-[0.625rem] bg-primary text-base font-semibold text-primary-foreground"
          >
            {step < STEPS.length - 1 ? "Continue" : "Create account"}
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      </form>

      <p className="mt-8 border-t border-foreground/10 pt-6 text-center text-[0.9375rem] text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
