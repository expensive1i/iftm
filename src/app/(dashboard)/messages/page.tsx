import type { Metadata } from "next";
import { Suspense } from "react";

import { MessagesPage } from "@/components/dashboard/messages-page";

export const metadata: Metadata = { title: "Messages" };

export default function Page() {
  // The page reads ?with= (who to open), which only the browser knows.
  return (
    <Suspense>
      <MessagesPage />
    </Suspense>
  );
}
