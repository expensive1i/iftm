import type { Metadata } from "next";

import { OrganizationPage } from "@/components/dashboard/organization-page";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Organization" };

// Read in the browser, because what you see depends on who you are.
export const instant = false;

/* Cache Components needs at least one here; the rest are made when opened. */
export const generateStaticParams = () => [{ id: "none" }];

export default async function Page({ params }: Props) {
  return <OrganizationPage id={(await params).id} />;
}
