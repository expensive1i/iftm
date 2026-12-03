import type { Metadata } from "next";

import { PageGrid, PageIntro, Panel } from "@/components/dashboard/ui";
import { SmartReport } from "@/components/smart-report/smart-report";

export const metadata: Metadata = { title: "Smart report" };

/* Smart report, signed in: the guided report, with how it works beside it. */
export default function Page() {
  return (
    <PageGrid
      top={
        <PageIntro
          title="Smart report"
          description="Tell us what you saw at a public project. We'll turn it into a clear report and send it where people are watching."
        />
      }
      aside={
        <Panel className="p-5">
          <h2 className="text-sm font-semibold text-foreground">
            How a smart report works
          </h2>
          <ol className="mt-3 space-y-3 text-xs/5 text-foreground/70">
            <li>
              <span className="font-semibold text-foreground">
                Answer four short steps.
              </span>{" "}
              What you saw, where, and your evidence.
            </li>
            <li>
              <span className="font-semibold text-foreground">
                We write it up.
              </span>{" "}
              A clear title and the key facts, from your answers.
            </li>
            <li>
              <span className="font-semibold text-foreground">
                It finds its audience.
              </span>{" "}
              We match it to campaigns already tracking that project.
            </li>
            <li>
              <span className="font-semibold text-foreground">
                The team follows up
              </span>{" "}
              with the agency responsible, and you get updates.
            </li>
          </ol>
        </Panel>
      }
    >
      <SmartReport />
    </PageGrid>
  );
}
