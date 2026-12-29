import type { Metadata } from "next";

import { CountriesPage } from "@/components/admin/pages/countries";

export const metadata: Metadata = { title: "Countries" };

export default function Page() {
  return <CountriesPage />;
}
