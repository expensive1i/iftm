"use client";

import { ComboField } from "@/components/ui/combo-field";
import { countries } from "@/lib/analytics/countries";
import { cn } from "@/lib/utils";

/** A round country flag from /public/flags. */
function Flag({ code, className }: { code: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/flags/${code.toLowerCase()}.svg`}
      alt=""
      aria-hidden
      width={22}
      height={22}
      className={cn(
        "size-[1.375rem] shrink-0 rounded-full object-cover ring-1 ring-black/10",
        className,
      )}
    />
  );
}

const OPTIONS = [...countries]
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((c) => ({
    value: c.iso2,
    label: c.name,
    icon: <Flag code={c.iso2} />,
  }));

/**
 * The countries where iFollowTheMoney is active, each with its flag. The
 * value is the country's ISO2 code (e.g. "NG").
 */
export function CountryField(
  props: Omit<
    React.ComponentProps<typeof ComboField>,
    "options" | "placeholder" | "searchLabel"
  >,
) {
  return (
    <ComboField
      {...props}
      options={OPTIONS}
      placeholder="Choose your country"
      searchLabel="Search countries"
    />
  );
}
