import type { Metadata } from "next";

import { PostsAdminPage } from "@/components/admin/pages/posts";

export const metadata: Metadata = { title: "Posts" };

export default function Page() {
  return <PostsAdminPage />;
}
