import type { Metadata } from "next";

import { ProfilePhotosPage } from "@/components/dashboard/profile";

export const metadata: Metadata = { title: "Field photos" };

export default function Page() {
  return <ProfilePhotosPage />;
}
