import type { Metadata } from "next";

import { CommentsAdminPage } from "@/components/admin/pages/comments";

export const metadata: Metadata = { title: "Comments" };

export default function Page() {
  return <CommentsAdminPage />;
}
