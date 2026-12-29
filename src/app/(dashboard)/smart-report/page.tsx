import type { Metadata } from "next";

import { Panel } from "@/components/dashboard/ui";
import { ReportPage } from "@/components/smart-report/report-pages";
import { SmartReport } from "@/components/smart-report/smart-report";

export const metadata: Metadata = { title: "Smart report" };

const HOW = [
  ["You write it.", "Name the project, say where it is and what you saw."],
  ["Our team checks it.", "They may ask you for more information."],
  ["It’s published.", "Everyone can read it. Your name isn’t shown."],
];

/* Smart report, signed in: the guided report, with what happens beside it. */
export default function Page() {
  return (
    <ReportPage
      at="/smart-report"
      aside={
        <Panel className="p-5">
          <h2 className="text-sm font-semibold text-foreground">
            What happens to a report
          </h2>
          <ol className="mt-3 space-y-3 text-xs/5 text-foreground/70">
            {HOW.map(([what, more]) => (
              <li key={what}>
                <span className="font-semibold text-foreground">{what}</span>{" "}
                {more}
              </li>
            ))}
          </ol>
        </Panel>
      }
    >
      <SmartReport />
    </ReportPage>
  );
}
