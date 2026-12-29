import type { Metadata } from "next";

import { WebsitePagesPage } from "@/components/admin/pages/website";

export const metadata: Metadata = { title: "Website pages" };

export default function Page() {
  return <WebsitePagesPage />;
}
