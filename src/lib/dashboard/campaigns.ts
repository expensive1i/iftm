import { groups, me, people, type Person } from "@/lib/dashboard/sample";

/*
 * Sample content for the campaign, trend, discover, group, organisation and
 * saved pages, shaped like the live platform's data (ifollowthemoney.org):
 * a campaign has a place (state, LGA), a status, a project category, an
 * optional budget and amount spent, a cover photo and comments. Times are
 * fixed strings (no clock reads while rendering).
 */

export const STATUSES = [
  "Ongoing",
  "Completed",
  "Stopped",
  "Flagged",
  "Not started",
] as const;
export type CampaignStatus = (typeof STATUSES)[number];

export const CATEGORIES = [
  "Politics",
  "Water, Sanitation & Hygiene",
  "Education",
  "Health Care",
  "Road Construction",
  "Petition",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
];

export type Campaign = {
  id: string;
  title: string;
  excerpt: string;
  /** The full description, as paragraphs. */
  body: string[];
  author: Person;
  time: string;
  state: string;
  lga: string;
  status: CampaignStatus;
  category: Category;
  /** In naira. Omitted when the project has no published budget. */
  budget?: number;
  spent?: number;
  cover?: string;
  likes: number;
  followers: number;
  comments: { who: Person; text: string; time: string }[];
};

export const campaigns: Campaign[] = [
  {
    id: "track-surwash-kaduna",
    title: "Track the SURWASH water and sanitation projects in Kaduna",
    excerpt:
      "Solar boreholes, modern toilets and pipeline expansions are being built across six LGAs. Help us check every site before the 2027 deadline.",
    body: [
      "The multi-billion naira SURWASH programme is building solar-powered boreholes, modern toilets and pipeline expansions across Kaduna State. These projects belong to you.",
      "To make sure they are delivered by the June 2027 deadline, we need citizens in Chikun, Igabi, Jaba, Jema'a, Sabon Gari and Soba to visit the sites near them, take photos and report what they see.",
      "Seen a new borehole or toilet block in your community? Drop the community's name and a photo in the comments.",
    ],
    author: people.yusuf,
    time: "6 months ago",
    state: "Kaduna",
    lga: "Igabi",
    status: "Ongoing",
    category: "Water, Sanitation & Hygiene",
    budget: 12_400_000_000,
    spent: 5_150_000_000,
    cover: "/images/community/shikira-water-point.jpg",
    likes: 312,
    followers: 1_480,
    comments: [
      {
        who: people.tunde,
        text: "Visited the Rigachikun borehole yesterday. Pumping, but only two of the four taps work.",
        time: "2d",
      },
      {
        who: people.grace,
        text: "Can we get the contractor list per LGA? I'll put it in a sheet.",
        time: "1d",
      },
    ],
  },
  {
    id: "anka-tsangaya-classrooms",
    title: "Where are the 3 classrooms? Finish the Tsangaya school in Anka",
    excerpt:
      "Three furnished classrooms and an office were approved for the Tsangaya school. Work has not started. We are asking why.",
    body: [
      "Three furnished classrooms and an office were approved for the Tsangaya school in Anka LGA, with the money in the federal budget.",
      "Months later, the site is still empty and the children learn under a tree. This campaign asks the ministry and the contractor to start and finish the work.",
    ],
    author: people.ibrahim,
    time: "6 months ago",
    state: "Zamfara",
    lga: "Anka",
    status: "Not started",
    category: "Education",
    budget: 48_500_000,
    spent: 0,
    cover: "/images/community/zamfara-roofless-classroom.jpg",
    likes: 488,
    followers: 902,
    comments: [
      {
        who: people.amina,
        text: "Signed. We had the same in Rafi and a letter from the community got it moving.",
        time: "4d",
      },
    ],
  },
  {
    id: "bille-gas-leak",
    title: "The Bille gas leak: citizens deserve answers",
    excerpt:
      "Residents of Bille Kingdom in Degema LGA have lived with a gas leak for months. We want the clean-up budget published.",
    body: [
      "Residents of Bille Kingdom in Degema Local Government Area of Rivers State have raised concerns for months over a gas leak that has not been stopped.",
      "We are asking the state to publish what was budgeted and spent on the clean-up, and when it will be finished.",
    ],
    author: people.chiamaka,
    time: "5 months ago",
    state: "Rivers",
    lga: "Degema",
    status: "Flagged",
    category: "Petition",
    cover: "/images/community/delta-village-walk.jpg",
    likes: 264,
    followers: 640,
    comments: [],
  },
  {
    id: "niger-lga-allocations",
    title: "What did our 25 LGAs do with ₦71.42 billion?",
    excerpt:
      "From January to May, Niger State's 25 councils received ₦71.42 billion from FAAC. Ask your council what it was spent on.",
    body: [
      "From January to May, the 25 Local Government Councils in Niger State received ₦71,415,893,081.02 from the Federation Account.",
      "Ask your council what it was used for, then post what you find here, with photos of any projects you can visit.",
    ],
    author: people.amina,
    time: "2 weeks ago",
    state: "Niger",
    lga: "Minna",
    status: "Ongoing",
    category: "Politics",
    budget: 71_415_893_081,
    cover: "/images/community/niger-site-visit.jpg",
    likes: 921,
    followers: 2_310,
    comments: [
      {
        who: people.yusuf,
        text: "Going to the Rafi council office on Monday with the breakdown.",
        time: "1h",
      },
    ],
  },
  {
    id: "bauchi-girls-school-block",
    title: "New classroom block for the girls' school in Bauchi",
    excerpt:
      "We flagged the overcrowded classrooms last term. The new block is now built and in use.",
    body: [
      "Last term we flagged the girls' secondary school, where 90 students shared one room.",
      "The new classroom block is now up and in use. Thank you to everyone who visited, wrote and shared.",
    ],
    author: people.ibrahim,
    time: "1 month ago",
    state: "Bauchi",
    lga: "Bauchi",
    status: "Completed",
    category: "Education",
    budget: 32_000_000,
    spent: 31_200_000,
    cover: "/images/community/bauchi-schoolgirls.jpg",
    likes: 1_204,
    followers: 1_870,
    comments: [
      {
        who: people.grace,
        text: "This is what following the money looks like. Well done!",
        time: "3w",
      },
    ],
  },
  {
    id: "kakulu-clean-water",
    title: "Clean water for Kakulu",
    excerpt:
      "A solar borehole with outlets was promised for Kakulu in Zing LGA. Work stopped halfway.",
    body: [
      "A solar borehole with reticulation outlets was promised for Kakulu community in Zing LGA as a zonal intervention project.",
      "Work stopped halfway: the tank stands, but there are no pipes or taps. We are asking the contractor to return.",
    ],
    author: people.grace,
    time: "1 year ago",
    state: "Taraba",
    lga: "Zing",
    status: "Stopped",
    category: "Water, Sanitation & Hygiene",
    budget: 25_000_000,
    spent: 11_800_000,
    cover: "/images/community/bagega-well.jpg",
    likes: 140,
    followers: 388,
    comments: [],
  },
];

export const myCampaigns = campaigns.filter(
  (c) => c.author.handle === me.handle,
);

export const campaignById = (id: string) => campaigns.find((c) => c.id === id);

/** Naira, short: ₦12.4B, ₦48.5M, ₦0. */
export function naira(n: number) {
  if (n >= 1e9) return `₦${(n / 1e9).toFixed(2).replace(/\.?0+$/, "")}B`;
  if (n >= 1e6) return `₦${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1e3) return `₦${(n / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return `₦${n}`;
}

/* ---------- Trends ---------- */

export type Trend = {
  tag: string;
  posts: number;
  category: Category | "General";
  state?: string;
  /** Posts per day over the last week, oldest first, for a sparkline. */
  week: number[];
};

export const trends: Trend[] = [
  {
    tag: "FollowTheMoney",
    posts: 1240,
    category: "General",
    week: [90, 120, 140, 160, 180, 210, 340],
  },
  {
    tag: "FAACallocations",
    posts: 860,
    category: "Politics",
    state: "Niger",
    week: [40, 60, 90, 110, 150, 180, 230],
  },
  {
    tag: "TrackSURWASHKaduna",
    posts: 640,
    category: "Water, Sanitation & Hygiene",
    state: "Kaduna",
    week: [30, 50, 70, 90, 110, 130, 160],
  },
  {
    tag: "DemandAccountabilityNasarawa",
    posts: 418,
    category: "Politics",
    state: "Nasarawa",
    week: [80, 70, 60, 55, 50, 48, 55],
  },
  {
    tag: "NasarawaMarketProject",
    posts: 372,
    category: "Road Construction",
    state: "Nasarawa",
    week: [20, 30, 45, 50, 60, 70, 97],
  },
  {
    tag: "WhereAreTheClassrooms",
    posts: 330,
    category: "Education",
    state: "Zamfara",
    week: [10, 20, 30, 50, 60, 70, 90],
  },
  {
    tag: "BenueDeservesPeace",
    posts: 296,
    category: "Petition",
    state: "Benue",
    week: [60, 50, 45, 40, 35, 30, 36],
  },
  {
    tag: "PrimaryHealthCentres",
    posts: 254,
    category: "Health Care",
    week: [25, 30, 32, 35, 40, 42, 50],
  },
  {
    tag: "GoodGovernance",
    posts: 210,
    category: "Politics",
    week: [30, 28, 30, 29, 31, 30, 32],
  },
  {
    tag: "ServiceDelivery",
    posts: 188,
    category: "General",
    week: [20, 22, 25, 24, 30, 31, 36],
  },
  {
    tag: "OpenGovernment",
    posts: 150,
    category: "Politics",
    week: [18, 20, 19, 22, 23, 24, 24],
  },
  {
    tag: "CitizenEngagement",
    posts: 126,
    category: "General",
    week: [15, 16, 18, 17, 19, 20, 21],
  },
];

/* ---------- Organisations ---------- */

export type Organization = {
  id: string;
  name: string;
  type: string;
  place: string;
  about: string;
  followers: number;
  campaigns: number;
  tone: string;
  verified?: boolean;
};

export const organizations: Organization[] = [
  {
    id: "connected-development",
    name: "Connected Development",
    type: "Civil society",
    place: "Abuja, FCT",
    about:
      "Empowering marginalised communities to hold government to account. Home of Follow The Money.",
    followers: 18_400,
    campaigns: 64,
    tone: "#D3000F",
    verified: true,
  },
  {
    id: "budgit",
    name: "BudgIT Foundation",
    type: "Civic tech",
    place: "Lagos",
    about:
      "Making public budgets simple, so every citizen can understand and question them.",
    followers: 12_100,
    campaigns: 22,
    tone: "#1D4ED8",
    verified: true,
  },
  {
    id: "niger-youth-network",
    name: "Niger Youth Accountability Network",
    type: "Community group",
    place: "Minna, Niger",
    about:
      "Young people tracking council spending and projects across Niger State.",
    followers: 2_340,
    campaigns: 9,
    tone: "#0F766E",
  },
  {
    id: "health-watch-ng",
    name: "Health Watch Nigeria",
    type: "NGO",
    place: "Enugu",
    about:
      "Monitoring primary health centres, from staffing to drugs and equipment.",
    followers: 4_870,
    campaigns: 15,
    tone: "#7C3AED",
  },
  {
    id: "wash-alliance-north",
    name: "WASH Alliance North",
    type: "Coalition",
    place: "Kano",
    about:
      "Water, sanitation and hygiene groups working together across the northern states.",
    followers: 3_120,
    campaigns: 11,
    tone: "#B45309",
  },
];

/* ---------- Groups (more detail than the sidebar list) ---------- */

export type GroupDetail = {
  id: string;
  name: string;
  members: number;
  photo: string;
  state: string;
  category: Category | "General";
  about: string;
  private?: boolean;
  joined?: boolean;
};

export const allGroups: GroupDetail[] = [
  {
    id: "niger-state-trackers",
    name: groups[0].name,
    members: 1204,
    photo: groups[0].photo,
    state: "Niger",
    category: "Politics",
    about:
      "Tracking FAAC allocations and council projects across Niger State's 25 LGAs.",
    joined: true,
  },
  {
    id: "education-watch",
    name: groups[1].name,
    members: 862,
    photo: groups[1].photo,
    state: "Bauchi",
    category: "Education",
    about:
      "Schools, classrooms and teachers: checking that what was budgeted gets built.",
    joined: true,
  },
  {
    id: "health-budget-network",
    name: groups[2].name,
    members: 540,
    photo: groups[2].photo,
    state: "FCT",
    category: "Health Care",
    about:
      "Following health budgets from the ministry to the primary health centre.",
    joined: true,
  },
  {
    id: "kano-water-watch",
    name: "Kano Water Watch",
    members: 712,
    photo: "/images/community/kano-young-trackers.jpg",
    state: "Kano",
    category: "Water, Sanitation & Hygiene",
    about:
      "Boreholes, taps and toilets in Kano: reported, photographed, followed up.",
  },
  {
    id: "delta-roads",
    name: "Delta Roads Monitor",
    members: 398,
    photo: "/images/community/delta-village-walk.jpg",
    state: "Delta",
    category: "Road Construction",
    about: "Rural roads and bridges in Delta State, one kilometre at a time.",
    private: true,
  },
  {
    id: "sokoto-community-voices",
    name: "Sokoto Community Voices",
    members: 455,
    photo: "/images/community/sokoto-community-meeting.jpg",
    state: "Sokoto",
    category: "General",
    about:
      "Town halls and community meetings on how public money is used in Sokoto.",
  },
];

/* ---------- Saved ---------- */

export const saved = {
  campaigns: [campaigns[0], campaigns[1], campaigns[4]],
};
