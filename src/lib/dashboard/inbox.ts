import { people, type Person } from "@/lib/dashboard/sample";

/*
 * Sample messages and notifications for the signed-in person (Amina),
 * until the platform's API is connected. Times are fixed strings.
 */

export type Message = { from: "me" | "them"; text: string; time: string };

export type Conversation = {
  id: string;
  with: Person;
  unread: number;
  /** A campaign the chat is about, shown under the name. */
  about?: string;
  messages: Message[];
};

export const conversations: Conversation[] = [
  {
    id: "yusuf",
    with: people.yusuf,
    unread: 2,
    about: "Clean water, Kano",
    messages: [
      {
        from: "them",
        text: "I got the contractor's name for the borehole project.",
        time: "09:12",
      },
      {
        from: "me",
        text: "Great. Is it the same company as the Ungogo one?",
        time: "09:20",
      },
      {
        from: "them",
        text: "Yes, same company. Their site sign says work starts in March 2025.",
        time: "09:31",
      },
      {
        from: "them",
        text: "I'll draft the letter to the ministry tonight. Can you review it tomorrow?",
        time: "09:32",
      },
    ],
  },
  {
    id: "chiamaka",
    with: people.chiamaka,
    unread: 0,
    about: "Niger LGA allocations",
    messages: [
      {
        from: "me",
        text: "Could you turn the FAAC figures into a simple chart for the town hall?",
        time: "Mon",
      },
      {
        from: "them",
        text: "Sure. Monthly per LGA, or totals for Jan to May?",
        time: "Mon",
      },
      {
        from: "me",
        text: "Monthly, so people can see the pattern.",
        time: "Mon",
      },
      { from: "them", text: "Done, sending it over now.", time: "Mon" },
    ],
  },
  {
    id: "grace",
    with: people.grace,
    unread: 1,
    messages: [
      {
        from: "them",
        text: "The PHC in our ward finally put up the staff schedule!",
        time: "Sun",
      },
      {
        from: "them",
        text: "Thanks for sharing the template letter, it worked.",
        time: "Sun",
      },
    ],
  },
  {
    id: "tunde",
    with: people.tunde,
    unread: 0,
    messages: [
      {
        from: "them",
        text: "Saw your post on the 25 LGAs. Mind if I quote it in my piece?",
        time: "Fri",
      },
      {
        from: "me",
        text: "Go ahead, just link the campaign page.",
        time: "Fri",
      },
    ],
  },
  {
    id: "ibrahim",
    with: people.ibrahim,
    unread: 0,
    about: "Schools in Bauchi",
    messages: [
      {
        from: "them",
        text: "Photos from the new classroom block are up.",
        time: "12 Nov",
      },
    ],
  },
];

export type NotificationKind =
  "like" | "comment" | "follow" | "mention" | "campaign" | "group";

export type Notification = {
  id: string;
  kind: NotificationKind;
  who: Person;
  /** What happened, after the person's name. */
  text: string;
  /** What it's about (a post or campaign title), shown quoted. */
  target?: string;
  href: string;
  time: string;
  day: "Today" | "This week" | "Earlier";
  unread?: boolean;
};

export const notifications: Notification[] = [
  {
    id: "n1",
    kind: "comment",
    who: people.yusuf,
    text: "commented on your campaign",
    target: "What did our 25 LGAs do with ₦71.42 billion?",
    href: "/campaigns/niger-lga-allocations",
    time: "1h",
    day: "Today",
    unread: true,
  },
  {
    id: "n2",
    kind: "like",
    who: people.grace,
    text: "and 38 others liked your post",
    target: "Our 25 local governments received ₦71.42 billion in five months.",
    href: "/feed",
    time: "2h",
    day: "Today",
    unread: true,
  },
  {
    id: "n3",
    kind: "follow",
    who: people.tunde,
    text: "started following you",
    href: "/profile",
    time: "5h",
    day: "Today",
    unread: true,
  },
  {
    id: "n4",
    kind: "campaign",
    who: people.ibrahim,
    text: "marked a campaign you follow as Completed",
    target: "New classroom block for the girls' school in Bauchi",
    href: "/campaigns/bauchi-girls-school-block",
    time: "Yesterday",
    day: "This week",
  },
  {
    id: "n5",
    kind: "mention",
    who: people.chiamaka,
    text: "mentioned you in a comment",
    target: "@amina.bello the monthly chart is ready for the town hall.",
    href: "/feed",
    time: "2 days ago",
    day: "This week",
  },
  {
    id: "n6",
    kind: "group",
    who: people.yusuf,
    text: "accepted your request to join",
    target: "Kano Water Watch",
    href: "/groups",
    time: "3 days ago",
    day: "This week",
  },
  {
    id: "n7",
    kind: "campaign",
    who: people.grace,
    text: "posted an update on a campaign you follow",
    target: "Track the SURWASH water and sanitation projects in Kaduna",
    href: "/campaigns/track-surwash-kaduna",
    time: "12 Nov",
    day: "Earlier",
  },
  {
    id: "n8",
    kind: "follow",
    who: people.chiamaka,
    text: "started following you",
    href: "/profile",
    time: "9 Nov",
    day: "Earlier",
  },
];

export const unreadMessages = conversations.reduce((n, c) => n + c.unread, 0);
export const unreadNotifications = notifications.filter((n) => n.unread).length;
