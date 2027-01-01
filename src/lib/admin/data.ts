import { countries } from "@/lib/analytics/countries";
import { STATES } from "@/lib/dashboard/campaigns";
import { type Person } from "@/lib/dashboard/sample";

/*
 * Sample data for the admin area until the admin endpoints are ready.
 * It is made the same way every time (a seeded random), so pages render the
 * same on the server and in the browser. Dates are fixed ISO days ("2026-12-07"),
 * never read from the clock, so Cache Components can prerender the pages.
 */

/* ---------- A seeded random, so the sample is stable ---------- */

function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = seeded(20261208);
const pick = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
const between = (lo: number, hi: number) =>
  Math.floor(lo + rand() * (hi - lo + 1));

/** "Today" for the sample: every date is counted back from here. */
export const TODAY = "2026-12-08";
const DAY = 86_400_000;
const TODAY_MS = Date.UTC(2026, 11, 8);
/** An ISO day, `n` days before TODAY. */
export const daysAgo = (n: number) =>
  new Date(TODAY_MS - n * DAY).toISOString().slice(0, 10);

/* ---------- People ---------- */

const FIRST = [
  "Aisha",
  "Chinedu",
  "Fatima",
  "Emeka",
  "Ngozi",
  "Yusuf",
  "Wanjiru",
  "Kofi",
  "Abena",
  "Tendai",
  "Chipo",
  "Musa",
  "Halima",
  "Kwame",
  "Esther",
  "Joseph",
  "Mercy",
  "Samuel",
  "Zainab",
  "Daniel",
  "Blessing",
  "Peter",
  "Akosua",
  "Juma",
  "Fanta",
  "Lamin",
  "Mariama",
  "Tesfaye",
  "Hiwot",
  "Nyasha",
];
const LAST = [
  "Abdullahi",
  "Okafor",
  "Mensah",
  "Kamau",
  "Banda",
  "Phiri",
  "Moyo",
  "Diallo",
  "Ceesay",
  "Kollie",
  "Tadesse",
  "Ndlovu",
  "Eze",
  "Adeyemi",
  "Owusu",
  "Otieno",
  "Sesay",
  "Kargbo",
  "Mbah",
  "Tanko",
];
const ROLES = [
  "Citizen tracker",
  "Journalist",
  "Civil society",
  "Community leader",
  "Student",
] as const;
const TONES = [
  "#D3000F",
  "#334155",
  "#0F766E",
  "#B45309",
  "#1D4ED8",
  "#7C3AED",
];

const activeCountries = countries.map((c) => c.name);

function makePerson(i: number): Person & { country: string } {
  const first = FIRST[i % FIRST.length];
  const last = LAST[(i * 7) % LAST.length];
  const country = i % 3 === 0 ? "Nigeria" : pick(activeCountries);
  return {
    handle: `${first}.${last}${i}`.toLowerCase(),
    name: `${first} ${last}`,
    role: pick(ROLES),
    place: country === "Nigeria" ? `${pick(STATES)}, Nigeria` : country,
    tone: TONES[i % TONES.length],
    verified: rand() < 0.3,
    country,
  };
}

const crowd = Array.from({ length: 80 }, (_, i) => makePerson(i + 1));
const someone = () => pick(crowd);

/** The signed-in admin (sample). */
export const adminMe: Person = {
  handle: "halima.yusuf.admin",
  name: "Halima Yusuf",
  role: "Super admin",
  place: "Abuja, Nigeria",
  tone: TONES[0],
  verified: true,
};

export const REVIEW_STATUSES = ["Waiting", "Approved", "Rejected"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const REPORT_REASONS = [
  "Spam",
  "False information",
  "Insult or hate",
  "Private details shared",
  "Violence",
  "Something else",
] as const;

/* ---------- Verification (blue badge) requests ---------- */

export type BadgeRequest = {
  id: string;
  person: Person;
  country: string;
  as: "Citizen tracker" | "Journalist" | "Organization";
  documents: string[];
  sent: string;
  status: ReviewStatus | "More info asked";
  note?: string;
  /** Why it was turned down, as the person sees it. */
  reason?: string;
};

export const badgeRequests: BadgeRequest[] = crowd
  .slice(20, 38)
  .map((p, i) => ({
    id: `v${i + 1}`,
    person: { ...p, verified: false },
    country: p.country,
    as: pick(["Citizen tracker", "Journalist", "Organization"] as const),
    documents: ["ID card.pdf", "Proof of address.jpg"].slice(0, between(1, 2)),
    sent: daysAgo(between(0, 30)),
    status:
      i < 9
        ? "Waiting"
        : pick(["Approved", "Rejected", "More info asked"] as const),
    note:
      i % 4 === 0
        ? "Shared three site visits with photos last month."
        : undefined,
  }));

export const STAFF_NAMES = [
  "Halima Yusuf",
  "Kelechi Nwosu",
  "Grace Wambui",
  "Ousman Jallow",
  "Ruth Chikwanha",
];

/* ---------- Budgets and spending ---------- */

const SECTORS = [
  "Health",
  "Education",
  "Water",
  "Roads",
  "Agriculture",
  "Power",
];

export type BudgetLine = {
  id: string;
  country: string;
  currency: string;
  place: string;
  sector: string;
  project: string;
  year: number;
  approved: number;
  released: number;
  spent: number;
  source: string;
};

export const budgetLines: BudgetLine[] = Array.from({ length: 56 }, (_, i) => {
  const c = i % 3 === 0 ? countries[0] : pick(countries);
  const approved = between(40, 900) * 1e6;
  const released = Math.round(approved * (0.3 + rand() * 0.7));
  return {
    id: `b${i + 1}`,
    country: c.name,
    currency: c.currency,
    place: c.name === "Nigeria" ? pick(STATES) : c.capital,
    sector: pick(SECTORS),
    project: `${pick(SECTORS)} project ${between(10, 99)}`,
    year: pick([2024, 2025, 2026]),
    approved,
    released,
    spent: Math.round(released * (0.2 + rand() * 0.8)),
    source: pick([
      "State budget 2026.pdf",
      "FAAC October.xlsx",
      "Ministry website",
      "Open treasury portal",
    ]),
  };
});

/* ---------- Website pages ---------- */

export type SitePage = {
  id: string;
  title: string;
  path: string;
  status: "Live" | "Draft" | "Scheduled";
  updated: string;
  by: string;
};

export const sitePages: SitePage[] = [
  ["Home page", "/"],
  ["About", "/about"],
  ["Contact", "/contact"],
  ["Download the app", "/download"],
  ["Analytics", "/analytics"],
  ["Smart report", "/smart-report"],
  ["Privacy policy", "/privacy"],
  ["Terms of use", "/terms"],
  ["Questions people ask", "/faq"],
  ["Menu and footer links", "—"],
].map(([title, path], i) => ({
  id: `pg${i + 1}`,
  title,
  path,
  status: i === 6 || i === 7 ? "Draft" : i === 8 ? "Scheduled" : "Live",
  updated: daysAgo(between(0, 80)),
  by: pick(STAFF_NAMES),
}));

/* ---------- Reported conversations ---------- */

export type ReportedChat = {
  id: string;
  from: Person;
  to: Person;
  reason: (typeof REPORT_REASONS)[number];
  lastLine: string;
  when: string;
  status: "Waiting" | "Blocked" | "Kept";
};

export const reportedChats: ReportedChat[] = Array.from(
  { length: 12 },
  (_, i) => ({
    id: `m${i + 1}`,
    from: someone(),
    to: someone(),
    reason: pick(REPORT_REASONS),
    lastLine: pick([
      "Send me your account number and I'll pay you",
      "Delete your report or else",
      "Join my investment group today",
      "Why do you keep posting about our LGA?",
    ]),
    when: daysAgo(between(0, 20)),
    status: i < 6 ? "Waiting" : pick(["Blocked", "Kept"] as const),
  }),
);

/* ---------- Photos and files ---------- */

const ALL_PHOTOS = [
  "abuja-health-dialogue",
  "abuja-school-visit",
  "bagega-girl",
  "bagega-well",
  "bauchi-community-meeting",
  "bauchi-officer-interview",
  "delta-elder",
  "delta-school-students",
  "delta-village-walk",
  "jos-community-group",
  "kaduna-advocates-meeting",
  "kano-tracker",
  "kano-young-trackers",
  "march-placards",
  "monitoring-team-training",
  "niger-site-visit",
  "niger-site-workers",
  "phc-schedule-check",
  "school-classroom",
  "shikira-water-point",
  "site-inspection-elders",
  "sokoto-community-meeting",
  "tracker-field",
  "village-women",
  "zamfara-roofless-classroom",
  "zamfara-schoolchildren",
];

export type MediaFile = {
  id: string;
  src: string;
  name: string;
  owner: Person;
  usedIn: string;
  size: number;
  added: string;
  flagged: boolean;
};

export const mediaFiles: MediaFile[] = ALL_PHOTOS.map((n, i) => ({
  id: `md${i + 1}`,
  src: `/images/community/${n}.jpg`,
  name: `${n}.jpg`,
  owner: someone(),
  usedIn: pick(["Smart report", "Post", "Campaign cover", "Group photo"]),
  size: between(180, 2400),
  added: daysAgo(between(0, 120)),
  flagged: i === 3 || i === 14,
}));
