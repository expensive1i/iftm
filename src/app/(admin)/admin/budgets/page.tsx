import type { Metadata } from "next";

import { BudgetsPage } from "@/components/admin/pages/budgets";

export const metadata: Metadata = { title: "Budgets & spending" };

export default function Page() {
  return <BudgetsPage />;
}
