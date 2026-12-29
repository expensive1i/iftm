import type { Metadata } from "next";

import { GroupPage } from "@/components/dashboard/group-page";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Group" };

// Read in the browser, because what you see depends on who you are.
export const instant = false;

/* Cache Components needs at least one here; the rest are made when opened. */
export const generateStaticParams = () => [{ id: "none" }];

export default async function Page({ params }: Props) {
  return <GroupPage id={(await params).id} />;
}
