import { people, type Person } from "@/lib/dashboard/sample";

/*
 * Sample notifications for the signed-in person (Amina),
 * until the platform's API is connected. Times are fixed strings.
 */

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
    href: "/campaigns",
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
    href: "/campaigns",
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
    href: "/campaigns",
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

export const unreadNotifications = notifications.filter((n) => n.unread).length;
