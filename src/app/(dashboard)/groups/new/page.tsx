import type { Metadata } from "next";

import { CreateGroupPage } from "@/components/dashboard/create-group-page";

export const metadata: Metadata = { title: "Create group" };

export default function Page() {
  return <CreateGroupPage />;
}
