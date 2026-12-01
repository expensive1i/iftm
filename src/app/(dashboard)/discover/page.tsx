import type { Metadata } from "next";

import { DiscoverPage } from "@/components/dashboard/discover-page";

export const metadata: Metadata = { title: "Discover" };

export default function Page() {
  return <DiscoverPage />;
}
