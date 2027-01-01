"use client";

import { useState, type FormEvent } from "react";

import { AdminPage } from "@/components/admin/ui";
import {
  Area,
  FormSection,
  Input,
  Switch,
} from "@/components/dashboard/form-bits";
import { Button } from "@/components/dashboard/kit/button";
import { useToast } from "@/components/dashboard/toast";
import { CloseIcon, LinkIcon } from "@/components/icons";

/*
 * Settings: how the whole platform behaves. Each section stands alone;
 * one Save at the bottom keeps them all. Keys for outside services are
 * hidden, with a button to copy them.
 */
const LANGUAGES = ["English", "French", "Hausa", "Yoruba", "Igbo", "Swahili"];
const KEYS = [
  { name: "Maps", value: "mk_live_8f2a••••••••••3c91" },
  { name: "Email service", value: "em_live_51b0••••••••••a7e2" },
  { name: "Phone alerts", value: "pa_live_0c77••••••••••19fd" },
];

export function SettingsPage() {
  const [toast, show] = useToast();
  const [s, setS] = useState({
    name: "Follow The Money",
    email: "hello@followthemoney.ng",
    phone: "+234 800 000 0000",
    openSignUp: true,
    emailCheck: true,
    minAge: "16",
    photoMb: "8",
    blurFaces: true,
    words: ["idiot", "scam artist", "thief"],
    fromName: "Follow The Money",
    replyTo: "support@followthemoney.ng",
    languages: ["English", "French", "Hausa"],
    maintenance: false,
    maintenanceNote: "We're making things better. Back soon.",
  });
  const [word, setWord] = useState("");
  const set = <K extends keyof typeof s>(k: K, v: (typeof s)[K]) =>
    setS((o) => ({ ...o, [k]: v }));

  return (
    <AdminPage title="Settings" description="How the whole platform behaves.">
      <form
        className="space-y-3"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          show("Settings saved");
        }}
      >
        <FormSection
          step={1}
          title="Platform details"
          description="Shown on the site and in emails."
        >
          <Input
            label="Name"
            value={s.name}
            onChange={(e) => set("name", e.target.value)}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Contact email"
              type="email"
              value={s.email}
              onChange={(e) => set("email", e.target.value)}
            />
            <Input
              label="Phone"
              value={s.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
          </div>
        </FormSection>

        <FormSection step={2} title="Signing up">
          <Switch
            label="Anyone can sign up"
            description="Turn off to stop new accounts for a while."
            checked={s.openSignUp}
            onChange={(v) => set("openSignUp", v)}
          />
          <Switch
            label="Check email before first sign in"
            checked={s.emailCheck}
            onChange={(v) => set("emailCheck", v)}
          />
          <Input
            label="Youngest age allowed"
            type="number"
            min={13}
            className="sm:max-w-[12rem]"
            value={s.minAge}
            onChange={(e) => set("minAge", e.target.value)}
          />
        </FormSection>

        <FormSection step={3} title="Photos and files">
          <Input
            label="Biggest photo (MB)"
            type="number"
            min={1}
            className="sm:max-w-[12rem]"
            value={s.photoMb}
            onChange={(e) => set("photoMb", e.target.value)}
          />
          <Switch
            label="Blur faces in Smart report photos"
            description="Before anyone else sees them."
            checked={s.blurFaces}
            onChange={(v) => set("blurFaces", v)}
          />
        </FormSection>

        <FormSection
          step={4}
          title="Blocked words"
          description="Posts and comments with these words are held for checking."
        >
          <div className="flex flex-wrap gap-2">
            {s.words.map((w) => (
              <span
                key={w}
                className="inline-flex h-8 items-center gap-1 rounded-full bg-(--hover) pr-1 pl-3 text-[0.8125rem] text-foreground"
              >
                {w}
                <button
                  type="button"
                  aria-label={`Remove ${w}`}
                  onClick={() =>
                    set(
                      "words",
                      s.words.filter((x) => x !== w),
                    )
                  }
                  className="grid size-6 cursor-pointer place-items-center rounded-full text-muted hover:text-foreground"
                >
                  <CloseIcon className="size-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={word}
              onChange={(e) => setWord(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                const v = word.trim().toLowerCase();
                if (v && !s.words.includes(v)) set("words", [...s.words, v]);
                setWord("");
              }}
              placeholder="Type a word and press Enter"
              className="h-10 w-full max-w-sm rounded-md border border-(--field-line) bg-(--card) px-3 text-[0.8125rem] outline-none placeholder:text-muted focus:border-primary"
            />
          </div>
        </FormSection>

        <FormSection step={5} title="Emails">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Sent from (name)"
              value={s.fromName}
              onChange={(e) => set("fromName", e.target.value)}
            />
            <Input
              label="Replies go to"
              type="email"
              value={s.replyTo}
              onChange={(e) => set("replyTo", e.target.value)}
            />
          </div>
        </FormSection>

        <FormSection
          step={6}
          title="Languages"
          description="The languages people can pick."
        >
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((l) => {
              const on = s.languages.includes(l);
              return (
                <button
                  key={l}
                  type="button"
                  aria-pressed={on}
                  disabled={l === "English"}
                  onClick={() =>
                    set(
                      "languages",
                      on
                        ? s.languages.filter((x) => x !== l)
                        : [...s.languages, l],
                    )
                  }
                  className={
                    on
                      ? "h-9 cursor-pointer rounded-full bg-(--nav-on-bg) px-4 text-[0.8125rem] font-semibold text-(--nav-on-ink) disabled:cursor-default"
                      : "h-9 cursor-pointer rounded-full border border-(--field-line) px-4 text-[0.8125rem] text-foreground/75 hover:text-foreground"
                  }
                >
                  {l}
                </button>
              );
            })}
          </div>
        </FormSection>

        <FormSection
          step={7}
          title="Keys for outside services"
          description="Kept hidden. Ask a developer before changing these."
        >
          <ul className="divide-y divide-(--line) rounded-[7px] border border-(--line)">
            {KEYS.map((k) => (
              <li key={k.name} className="flex items-center gap-3 px-4 py-3">
                <span className="w-32 shrink-0 text-[0.8125rem] font-semibold text-foreground">
                  {k.name}
                </span>
                <code className="min-w-0 flex-1 truncate text-xs text-muted">
                  {k.value}
                </code>
                <button
                  type="button"
                  aria-label={`Copy ${k.name} key`}
                  onClick={() => show("Hidden keys can't be copied here")}
                  className="grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-(--hover) hover:text-foreground"
                >
                  <LinkIcon className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </FormSection>

        <FormSection
          step={8}
          title="Closed for work"
          description="Shows a note instead of the site. Admins can still get in."
        >
          <Switch
            label="Close the site for now"
            checked={s.maintenance}
            onChange={(v) => set("maintenance", v)}
          />
          {s.maintenance && (
            <Area
              label="Note people will see"
              rows={3}
              value={s.maintenanceNote}
              onChange={(e) => set("maintenanceNote", e.target.value)}
            />
          )}
        </FormSection>

        <div className="flex justify-end pt-1">
          <Button type="submit" className="px-6">
            Save settings
          </Button>
        </div>
      </form>
      {toast}
    </AdminPage>
  );
}
