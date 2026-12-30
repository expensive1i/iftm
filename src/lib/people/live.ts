import { siteLink } from "@/lib/api/uploads";
import { countries } from "@/lib/analytics/countries";
import type { MiniUser, User } from "@/lib/api";
import type { Person } from "@/lib/dashboard/sample";

/** Someone the API mentions, as the app shows people. */
export function toPersonLite(u: MiniUser | null): Person {
  return {
    id: u?.id,
    handle: u?.username ?? `user${u?.id ?? ""}`,
    name: u?.full_name.trim() || "Follow The Money",
    role: "",
    place: "",
    tone: "#D3000F",
    // Any address is fine here: avatars are plain <img>s. The platform's
    // stand-in picture means none was added.
    photo: u?.profile_image?.includes("/uploads/defaults/")
      ? undefined
      : siteLink(u?.profile_image),
  };
}

export type LivePerson = Person & { id: number; followed: boolean };

/** Someone with their full profile. */
export const toPerson = (u: User): LivePerson => ({
  ...toPersonLite(u),
  id: u.id,
  role: u.is_organization ? "Organisation" : "Citizen tracker",
  place: countries.find((c) => c.id === u.country_id)?.name ?? "",
  followed: u.is_followed,
});

const LINKS = [
  ["facebook", "Facebook"],
  ["twitter", "X"],
  ["instagram", "Instagram"],
  ["youtube", "YouTube"],
] as const;
export type SocialKey = (typeof LINKS)[number][0];
export type SocialLink = { key: SocialKey; label: string; url: string };
export const SOCIALS = LINKS;

/** Their links, only real web addresses. */
export const socialLinks = (u: Pick<User, SocialKey>): SocialLink[] =>
  LINKS.flatMap(([key, label]) => {
    const url = u[key];
    return url && /^https?:\/\//i.test(url) ? [{ key, label, url }] : [];
  });

const monthYear = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
});

/** "Joined March 2023". */
export function joinedOn(created: string | null) {
  const since = created ? new Date(created) : null;
  return since && !Number.isNaN(since.getTime())
    ? `Joined ${monthYear.format(since)}`
    : "";
}

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});
/** 1520 → "1.5K". */
export const short = (n: number) => compact.format(n);
