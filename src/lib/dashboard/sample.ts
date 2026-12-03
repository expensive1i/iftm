/*
 * Sample content for the signed-in dashboard (feed and profile) until it is
 * wired to the platform's API. People are invented, so their avatars are
 * initials rather than photos; post photos are CODE field photos. Times are
 * fixed strings: with Cache Components the page must not read the clock
 * while rendering.
 */

export type Person = {
  handle: string;
  name: string;
  role: string;
  place: string;
  /** Avatar background, from the brand-friendly set below. */
  tone: string;
  verified?: boolean;
  /** A photo they chose; without one, their DiceBear face is shown. */
  photo?: string;
};

const TONES = [
  "#D3000F",
  "#334155",
  "#0F766E",
  "#B45309",
  "#1D4ED8",
  "#7C3AED",
];

export const people: Record<string, Person> = {
  amina: {
    handle: "amina.bello",
    name: "Amina Bello",
    role: "Citizen tracker",
    place: "Minna, Niger",
    tone: TONES[0],
    verified: true,
  },
  tunde: {
    handle: "tunde.okoro",
    name: "Tunde Okoro",
    role: "Data journalist",
    place: "Ibadan, Oyo",
    tone: TONES[1],
    verified: true,
  },
  grace: {
    handle: "grace.eze",
    name: "Grace Eze",
    role: "Community health advocate",
    place: "Enugu",
    tone: TONES[2],
    verified: true,
  },
  ibrahim: {
    handle: "ibrahim.musa",
    name: "Ibrahim Musa",
    role: "Tracker · Education",
    place: "Bauchi",
    tone: TONES[3],
    verified: true,
  },
  chiamaka: {
    handle: "chiamaka.obi",
    name: "Chiamaka Obi",
    role: "Budget analyst",
    place: "Abuja",
    tone: TONES[4],
    verified: true,
  },
  yusuf: {
    handle: "yusuf.danjuma",
    name: "Yusuf Danjuma",
    role: "Tracker · Water",
    place: "Kano",
    tone: TONES[5],
    verified: true,
  },
};

/** The signed-in person in the sample. */
export const me = people.amina;

export type Post = {
  id: string;
  author: Person;
  time: string;
  /** A campaign the post belongs to, shown as a tag. */
  campaign?: string;
  title?: string;
  text: string;
  /** Formatted text (from the post editor); shown instead of `text`. */
  html?: string;
  /** A money figure pulled out of the post, shown big. */
  figure?: {
    amount: string;
    label: string;
    status?: "Tracking" | "Delivered" | "Stalled";
  };
  photos?: string[];
  likes: number;
  comments: { who: Person; text: string; time: string }[];
  shares: number;
  likedBy?: Person[];
};

export const posts: Post[] = [
  {
    id: "p1",
    author: people.amina,
    time: "2h",
    campaign: "Niger LGA allocations",
    title: "Our 25 local governments received ₦71.42 billion in five months.",
    text: "From January to May, the 25 Local Government Councils in Niger State received ₦71,415,893,081.02 from the Federation Account. Do you know what it was used for in your LGA? Ask your council, then post what you find here.",
    figure: {
      amount: "₦71.42B",
      label: "FAAC to 25 Niger LGAs · Jan–May 2026",
      status: "Tracking",
    },
    likes: 214,
    comments: [
      {
        who: people.yusuf,
        text: "Going to the Rafi council office on Monday with the breakdown.",
        time: "1h",
      },
      {
        who: people.chiamaka,
        text: "I can help turn the monthly figures into a simple chart for the town hall.",
        time: "48m",
      },
    ],
    shares: 37,
    likedBy: [people.grace, people.tunde],
  },
  {
    id: "p2",
    author: people.ibrahim,
    time: "5h",
    campaign: "Schools in Bauchi",
    text: "Visited the girls’ secondary school we flagged last term. The new classroom block is up and in use, and the students showed us round. Photos below.",
    figure: {
      amount: "1 block",
      label: "Classroom block · delivered",
      status: "Delivered",
    },
    // Ten photos: the post shows four, with "+6" on the fourth.
    photos: [
      "/images/community/bauchi-schoolgirls.jpg",
      "/images/community/bauchi-tirum-schoolgirls.jpg",
      "/images/community/bauchi-zaki-student.jpg",
      "/images/community/bauchi-community-meeting.jpg",
      "/images/community/bauchi-women-talk.jpg",
      "/images/community/bauchi-officer-interview.jpg",
      "/images/community/school-classroom.jpg",
      "/images/community/kuchingoro-schoolgirls.jpg",
      "/images/community/delta-school-students.jpg",
      "/images/community/abuja-school-visit.jpg",
    ],
    likes: 532,
    comments: [
      {
        who: people.grace,
        text: "This is what following the money looks like. Well done!",
        time: "3h",
      },
    ],
    shares: 61,
    likedBy: [people.amina, people.yusuf],
  },
  {
    id: "p3",
    author: people.grace,
    time: "Yesterday",
    campaign: "Primary health centres",
    text: "The PHC in our ward has its staff schedule on the wall now, after we asked for it at the last meeting. Small win, but it means mothers know when the nurse is in.",
    photos: ["/images/community/phc-schedule-check.jpg"],
    likes: 189,
    comments: [],
    shares: 12,
    likedBy: [people.amina],
  },
  {
    id: "p4",
    author: people.yusuf,
    time: "2 days ago",
    campaign: "Clean water, Kano",
    text: "The borehole promised for our area in the 2025 budget has not started. We have the budget line and the contractor’s name. Next step: a letter to the ministry, signed by the community.",
    figure: {
      amount: "0%",
      label: "Borehole project · not started",
      status: "Stalled",
    },
    photos: ["/images/community/site-inspection-elders.jpg"],
    likes: 97,
    comments: [
      {
        who: people.tunde,
        text: "Share the letter here when it’s ready, we’ll add our names.",
        time: "1d",
      },
    ],
    shares: 24,
  },
];

export type Group = {
  name: string;
  members: string;
  photo: string;
};

export const groups: Group[] = [
  {
    name: "Niger State Trackers",
    members: "1,204 members",
    photo: "/images/community/niger-site-visit.jpg",
  },
  {
    name: "Education Watch",
    members: "862 members",
    photo: "/images/community/school-classroom.jpg",
  },
  {
    name: "Health Budget Network",
    members: "540 members",
    photo: "/images/community/abuja-health-dialogue.jpg",
  },
];

export const trending = [
  { tag: "FAAC allocations", posts: "1.2k posts this week" },
  { tag: "Primary health centres", posts: "640 posts this week" },
  { tag: "Rural roads", posts: "418 posts this week" },
  { tag: "School feeding", posts: "302 posts this week" },
];

export const suggestions = [people.tunde, people.chiamaka, people.grace];

/** For the profile page. */
export const profile = {
  person: me,
  bio: "Following the money behind schools and clinics in Niger State. Ask me about FAAC.",
  stats: [
    { label: "Reports", value: "48" },
    { label: "Followers", value: "2.4k" },
    { label: "Following", value: "312" },
  ],
  campaigns: [
    "Niger LGA allocations",
    "Schools in Bauchi",
    "Primary health centres",
  ],
  joined: "Joined March 2023",
  photos: [
    "/images/community/niger-site-visit.jpg",
    "/images/community/niger-site-workers.jpg",
    "/images/community/monitoring-team-training.jpg",
    "/images/community/zamfara-roofless-classroom.jpg",
    "/images/community/sokoto-community-meeting.jpg",
  ],
};
