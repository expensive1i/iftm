"use client";

import { useEffect, useId, useState, type ReactNode } from "react";

import { TextField } from "@/components/ui/text-field";
import { PhotoIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/*
 * Small form pieces for the create pages, alongside the site's own fields
 * (src/components/ui/text-field.tsx): a numbered form section, a photo drop
 * zone with a preview, an on/off switch, and a naira amount field.
 */

/** A titled section of a form, numbered, on a white panel. */
export function FormSection({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[7px] border border-(--line) bg-(--card) p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--tint) text-xs font-bold text-primary">
          {step}
        </span>
        <div>
          <h2 className="font-semibold text-foreground">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm text-muted">{description}</p>
          )}
        </div>
      </div>
      <div className="mt-5 space-y-5 pl-10">{children}</div>
    </section>
  );
}

/**
 * Pick or drop a photo: a dashed box that shows the photo once chosen,
 * with Change and Remove. Hands back the file and a preview URL.
 */
export function PhotoDrop({
  label,
  hint,
  shape = "wide",
  onChange,
}: {
  label: string;
  hint?: string;
  shape?: "wide" | "square";
  onChange: (photo: { file: File; url: string } | null) => void;
}) {
  const id = useId();
  const [url, setUrl] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  // Free the preview URL when it changes or the field goes away.
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  const take = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const next = URL.createObjectURL(file);
    setUrl(next);
    onChange({ file, url: next });
  };

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-foreground">{label}</p>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files[0]);
        }}
        className={cn(
          "relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[10px] border-[1.5px] border-dashed text-center transition-colors",
          shape === "wide" ? "aspect-[16/7]" : "size-32",
          over
            ? "border-primary bg-(--tint)"
            : "border-foreground/20 bg-(--subtle) hover:border-primary/60",
        )}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt=""
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <>
            <span className="grid size-10 place-items-center rounded-full bg-(--tint) text-primary">
              <PhotoIcon className="size-5" />
            </span>
            {shape === "wide" && (
              <>
                <span className="mt-3 text-sm font-semibold text-foreground">
                  Drop a photo here, or{" "}
                  <span className="text-primary">choose one</span>
                </span>
                {hint && (
                  <span className="mt-1 text-xs text-muted">{hint}</span>
                )}
              </>
            )}
          </>
        )}
        <input
          id={id}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => take(e.target.files?.[0])}
        />
      </label>
      {url && (
        <div className="mt-2 flex gap-3 text-sm">
          <label
            htmlFor={id}
            className="cursor-pointer font-semibold text-primary"
          >
            Change
          </label>
          <button
            type="button"
            onClick={() => {
              setUrl(null);
              onChange(null);
            }}
            className="font-semibold text-muted hover:text-foreground"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}

/** An on/off switch with a label and one line of help. */
export function Switch({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-4 text-left"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-foreground">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-xs text-muted">{description}</span>
        )}
      </span>
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-foreground/20",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-5 rounded-full bg-[#fff] shadow-sm transition-transform",
            checked && "translate-x-5",
          )}
        />
      </span>
    </button>
  );
}

/** A naira amount: ₦ in front, commas added as you type. */
export function MoneyField({
  label,
  value,
  onChange,
  hint,
  error,
}: {
  label: string;
  value: string;
  onChange: (digits: string) => void;
  hint?: string;
  error?: string;
}) {
  const shown = value ? Number(value).toLocaleString("en-NG") : "";
  return (
    <TextField
      label={label}
      inputMode="numeric"
      value={shown}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 15))}
      leading={<span className="text-sm font-semibold">₦</span>}
      hint={hint}
      error={error}
    />
  );
}
