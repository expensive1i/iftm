import type { Metadata } from "next";

import { MediaPage } from "@/components/admin/pages/media";

export const metadata: Metadata = { title: "Photos & files" };

export default function Page() {
  return <MediaPage />;
}
