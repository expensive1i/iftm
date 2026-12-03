"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { ChevronDownIcon, PhotoIcon, SearchIcon } from "@/components/icons";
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
    <section className="rounded-[7px] bg-(--card)">
      <div className="flex items-start gap-3 border-b border-(--line) px-5 py-4">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-(--pill) text-[0.6875rem] font-bold text-(--ink-accent)">
          {step}
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-muted">{description}</p>
          )}
        </div>
      </div>
      <div className="space-y-4 px-5 pt-4 pb-5">{children}</div>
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
      <p className="mb-1.5 text-xs font-semibold text-foreground/80">{label}</p>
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
          "relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-md border-[1.5px] border-dashed text-center transition-colors",
          shape === "wide" ? "aspect-[16/6]" : "aspect-square w-full",
          over
            ? "border-primary bg-(--tint)"
            : "border-(--field-line) bg-(--card) hover:border-primary/60",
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
            <span className="grid size-9 place-items-center rounded-full bg-(--pill) text-(--ink-accent)">
              <PhotoIcon className="size-[1.125rem]" />
            </span>
            {shape === "square" && (
              <span className="mt-2 text-xs font-medium text-muted">Add</span>
            )}
            {shape === "wide" && (
              <>
                <span className="mt-2.5 text-[0.8125rem] font-semibold text-foreground">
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
        <div className="mt-1.5 flex gap-3 text-xs">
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

/* ------------------------------------------------------------------ */
/* Compact dashboard fields: the label above, a white 40px box with a  */
/* fine border, the hint or error under it. Same look as the search    */
/* boxes, so forms feel part of the app rather than the public site.   */
/* ------------------------------------------------------------------ */

const BOX =
  "w-full rounded-md border bg-(--card) px-3 text-[0.8125rem] text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary";
const boxTone = (error?: string) =>
  error ? "border-primary" : "border-(--field-line) hover:border-foreground/25";

/** A label above a control, with help or an error under it. */
export function Field({
  label,
  hint,
  error,
  required,
  count,
  htmlFor,
  className,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  /** e.g. "42/160", shown on the right of the label. */
  count?: string;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="text-xs font-semibold text-foreground/80"
        >
          {label}
          {required && <span className="text-primary"> *</span>}
        </label>
        {count && <span className="text-[0.6875rem] text-muted">{count}</span>}
      </div>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-primary">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

type InputProps = Omit<React.ComponentProps<"input">, "className"> & {
  label: string;
  hint?: ReactNode;
  error?: string;
  /** Shown inside the box on the left (e.g. "@", "₦"). */
  prefix?: string;
  className?: string;
  /** Show "n/max" by the label. */
  counter?: boolean;
};

/** A one-line text box with its label. */
export function Input({
  label,
  hint,
  error,
  prefix,
  className,
  counter,
  required,
  id,
  ...props
}: InputProps) {
  const auto = useId();
  const fid = id ?? auto;
  const len = String(props.value ?? "").length;
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      htmlFor={fid}
      className={className}
      count={
        counter && props.maxLength ? `${len}/${props.maxLength}` : undefined
      }
    >
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[0.8125rem] font-medium text-muted">
            {prefix}
          </span>
        )}
        <input
          {...props}
          id={fid}
          required={required}
          aria-invalid={!!error || undefined}
          className={cn(BOX, "h-10", boxTone(error), prefix && "pl-7")}
        />
      </div>
    </Field>
  );
}

/** A multi-line text box with its label. */
export function Area({
  label,
  hint,
  error,
  className,
  counter,
  required,
  id,
  rows = 4,
  ...props
}: Omit<React.ComponentProps<"textarea">, "className"> & {
  label: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  counter?: boolean;
}) {
  const auto = useId();
  const fid = id ?? auto;
  const len = String(props.value ?? "").length;
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      htmlFor={fid}
      className={className}
      count={
        counter && props.maxLength ? `${len}/${props.maxLength}` : undefined
      }
    >
      <textarea
        {...props}
        id={fid}
        rows={rows}
        required={required}
        aria-invalid={!!error || undefined}
        className={cn(BOX, "block resize-y py-2.5 leading-6", boxTone(error))}
      />
    </Field>
  );
}

/**
 * A dropdown in the same compact box, with a search at the top of the list
 * (type to narrow long lists like the 37 states). ↑ ↓ move, Enter picks,
 * Esc closes.
 */
export function Choice({
  label,
  hint,
  error,
  required,
  options,
  value,
  onChange,
  placeholder = "Choose…",
  className,
  searchable = options.length > 6,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  /** Show the search box (on by default for lists over six). */
  searchable?: boolean;
}) {
  const fid = useId();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const term = q.trim().toLowerCase();
  const shown = term
    ? options.filter((o) => o.toLowerCase().includes(term))
    : options;

  const close = (refocus = true) => {
    setOpen(false);
    setQ("");
    if (refocus) trigger.current?.focus();
  };
  const openList = () => {
    setAt(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const pick = (o: string) => {
    onChange(o);
    close();
  };

  useEffect(() => {
    if (!open) return;
    const k = Math.max(0, options.indexOf(value));
    if (searchable) search.current?.focus();
    else listRef.current?.focus();
    listRef.current
      ?.querySelector(`[data-k="${k}"]`)
      ?.scrollIntoView({ block: "nearest" });
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the list opens
  }, [open]);

  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = shown.length;
      if (!n) return;
      const next =
        e.key === "ArrowDown" ? Math.min(n - 1, at + 1) : Math.max(0, at - 1);
      setAt(next);
      listRef.current
        ?.querySelector(`[data-k="${next}"]`)
        ?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (shown[at]) pick(shown[at]);
    } else if (e.key === "Tab") {
      close(false);
    }
  };

  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      htmlFor={fid}
      className={className}
    >
      <div ref={wrap} className="relative">
        <button
          ref={trigger}
          id={fid}
          type="button"
          onClick={() => (open ? close() : openList())}
          onKeyDown={(e) => {
            if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
              e.preventDefault();
              openList();
            }
          }}
          aria-haspopup="listbox"
          aria-expanded={open}

          className={cn(
            BOX,
            "flex h-10 cursor-pointer items-center justify-between gap-2 text-left",
            boxTone(error),
            open && "border-primary",
          )}
        >
          <span className={cn("truncate", !value && "text-muted")}>
            {value || placeholder}
          </span>
          <ChevronDownIcon
            className={cn(
              "size-4 shrink-0 text-muted transition-transform",
              open && "rotate-180",
            )}
          />
        </button>

        {open && (
          <div
            onKeyDown={keys}
            className="ftm-pop absolute inset-x-0 top-full z-[70] mt-1 overflow-hidden rounded-md bg-(--card) shadow-[0_8px_30px_rgb(0_0_0/0.12),0_0_0_1px_var(--line)]"
          >
            {searchable && (
              <div className="relative border-b border-(--line) p-1.5">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-3.5 -translate-y-1/2 text-muted" />
                <input
                  ref={search}
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setAt(0);
                  }}
                  placeholder={`Search ${label.toLowerCase()}`}
                  aria-label={`Search ${label.toLowerCase()}`}
                  className="h-8 w-full rounded-[5px] bg-transparent pr-2 pl-7 text-[0.8125rem] text-foreground outline-none placeholder:text-muted"
                />
              </div>
            )}
            <ul
              ref={listRef}
              role="listbox"
              tabIndex={-1}
              aria-label={label}
              className="max-h-60 overflow-y-auto p-1 outline-none"
            >
              {shown.map((o, k) => (
                <li
                  key={o}
                  data-k={k}
                  role="option"
                  aria-selected={o === value}
                  onPointerMove={() => setAt(k)}
                  onClick={() => pick(o)}
                  className={cn(
                    "flex h-8 cursor-pointer items-center justify-between gap-2 rounded-[5px] px-2.5 text-[0.8125rem] text-foreground select-none",
                    k === at && "bg-(--hover)",
                    o === value && "font-semibold",
                  )}
                >
                  <span className="truncate">{o}</span>
                  {o === value && (
                    <span className="text-primary">
                      <CheckIcon />
                    </span>
                  )}
                </li>
              ))}
              {shown.length === 0 && (
                <li className="px-2.5 py-3 text-center text-xs text-muted">
                  No match for “{q.trim()}”
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </Field>
  );
}

/** Cancel and the main button at the end of a form (full width on phones). */
export function FormActions({
  cancelHref,
  submit,
}: {
  cancelHref: string;
  submit: string;
}) {
  return (
    <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-end">
      <Link
        href={cancelHref}
        className="inline-flex h-10 items-center justify-center rounded-full px-5 text-[0.8125rem] font-semibold text-foreground/70 hover:bg-(--hover)"
      >
        Cancel
      </Link>
      <button
        type="submit"
        className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-6 text-[0.8125rem] font-semibold text-white transition-colors hover:bg-primary-hover"
      >
        {submit}
      </button>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-3.5"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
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
    <Input
      label={label}
      inputMode="numeric"
      placeholder="0"
      value={shown}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 15))}
      prefix="₦"
      hint={hint}
      error={error}
    />
  );
}
