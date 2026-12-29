import type { TagTone } from "@/components/dashboard/kit/tag";
import {
  ClockIcon,
  EyeOffIcon,
  FlagIcon,
  HeartIcon,
  SettingsIcon,
  type IconComponent,
} from "@/components/icons";
import type { MyReport, Report } from "@/lib/api";
import { cleanText, ownPhoto } from "@/lib/campaigns/live";
import { titleCase } from "@/lib/utils";

export type Delivery = Report["delivery_status"];

/** How a project can be: the API's five answers. */
export const DELIVERY: {
  key: Delivery;
  label: string;
  hint: string;
  icon: IconComponent;
  tone: TagTone;
}[] = [
  {
    key: "abandoned",
    label: "Abandoned",
    hint: "Work started, then stopped",
    icon: FlagIcon,
    tone: "red",
  },
  {
    key: "not_started",
    label: "Not started",
    hint: "Budgeted, but nothing on site",
    icon: EyeOffIcon,
    tone: "grey",
  },
  {
    key: "in_progress",
    label: "In progress",
    hint: "People are working on it",
    icon: ClockIcon,
    tone: "amber",
  },
  {
    key: "completed_not_working",
    label: "Completed but not working",
    hint: "Finished, but people can’t use it",
    icon: SettingsIcon,
    tone: "violet",
  },
  {
    key: "completed_working",
    label: "Completed and working",
    hint: "Finished and in use",
    icon: HeartIcon,
    tone: "green",
  },
];

/** Where a report is with our team, in plain words. */
export const REVIEW: Record<
  MyReport["status"],
  { label: string; tone: TagTone }
> = {
  pending: { label: "Waiting for review", tone: "amber" },
  approved: { label: "Published", tone: "green" },
  needs_info: { label: "More info asked", tone: "blue" },
  rejected: { label: "Not accepted", tone: "red" },
};

/** A report from the API, as the app shows it. */
export type LiveReport = {
  /** What people quote, e.g. "FTM-4K9QZR". */
  id: string;
  project: string;
  delivery: Delivery;
  state: string;
  stateId?: number;
  lga: string;
  story: string;
  photo?: string;
  time: string;
  /** Only on your own reports. */
  mine?: {
    /** The API's number for it, to change or delete it. */
    apiId: number;
    review: MyReport["status"];
    /** What the team wrote back. */
    note: string;
    anonymous: boolean;
    canEdit: boolean;
  };
};

export const toReport = (r: Report | MyReport): LiveReport => ({
  id: r.reference,
  project: cleanText(r.project_name),
  delivery: r.delivery_status,
  state: titleCase(r.state?.state_name ?? ""),
  stateId: r.state?.id,
  lga: titleCase(r.lga ?? ""),
  story: cleanText(r.description),
  photo: ownPhoto(r.photo),
  time: r.human_created_at ?? "",
  mine:
    "status" in r
      ? {
          apiId: r.id,
          review: r.status,
          note: r.moderation_note ?? "",
          anonymous: r.is_anonymous,
          canEdit: r.can_edit,
        }
      : undefined,
});
