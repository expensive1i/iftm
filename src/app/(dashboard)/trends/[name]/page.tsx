import type { Metadata } from "next";

import { TrendPage } from "@/components/dashboard/trend-page";

type Props = { params: Promise<{ name: string }> };

export const metadata: Metadata = { title: "Trend" };

// Read in the browser, because what you see depends on who you are.
export const instant = false;

/* Cache Components needs at least one here; the rest are made when opened. */
export const generateStaticParams = () => [{ name: "none" }];

export default async function Page({ params }: Props) {
  return <TrendPage name={(await params).name} />;
}
