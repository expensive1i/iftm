import type { ModerationReport } from "@/lib/api";
import type { Person } from "@/lib/dashboard/sample";
import { toReport, type LiveReport } from "@/lib/reports/live";
import { titleCase } from "@/lib/utils";

/** Where a report came from. */
export const SOURCES: Record<ModerationReport["source"], string> = {
  web: "Website",
  app: "Phone app",
  whatsapp: "WhatsApp",
};

/** A Smart report as the team sees it. */
export type TeamReport = Omit<LiveReport, "mine"> & {
  apiId: number;
  review: ModerationReport["status"];
  /** What the team wrote to the person. */
  note: string;
  decidedAt: string | null;
  source: string;
  zone: string;
  sentAt: string;
  anonymous: boolean;
  /** Who sent it, as far as your role may know. */
  sender: Person | null;
  email: string;
  phone: string;
};

export function toTeamReport(r: ModerationReport): TeamReport {
  const who = r.reporter;
  const name = who?.name || who?.username || who?.phone || who?.email;
  return {
    ...toReport(r),
    apiId: r.id,
    review: r.status,
    note: r.moderation_note ?? "",
    decidedAt: r.moderated_at,
    source: SOURCES[r.source],
    zone: r.zone?.label ?? "",
    sentAt: r.created_at,
    anonymous: r.is_anonymous,
    sender:
      who && name
        ? {
            handle: who.username ?? `report${r.id}`,
            name: titleCase(name),
            role: "",
            place: "",
            tone: "#D3000F",
          }
        : null,
    email: who?.email ?? "",
    phone: who?.phone ?? "",
  };
}

export const reportPlace = (r: { lga: string; state: string }) =>
  [r.lga, r.state].filter(Boolean).join(", ") || "—";
