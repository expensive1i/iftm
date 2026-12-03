import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { SmartReport } from "@/components/smart-report/smart-report";
import { Container } from "@/components/ui/container";

// The report form uses the dashboard's colour tokens (white cards, fine
// field borders); the public site loads them for this page.
import "../../(dashboard)/dashboard.css";

export const metadata: Metadata = {
  title: "Smart report",
  description:
    "Seen an abandoned, poor-quality or missing public project? Send a smart report in four short steps. No account needed.",
};

const POINTS = [
  {
    title: "Four short steps",
    text: "What you saw, where, your evidence, then a quick review.",
  },
  {
    title: "Written up for you",
    text: "A clear title and the key facts, built from your answers.",
  },
  {
    title: "Seen by the right people",
    text: "Matched to campaigns already tracking that project.",
  },
];

/*
 * The public Smart report: the banner, as on the other pages, then the
 * guided report on a soft grey band, with how it works beside it. Anyone
 * can send one; after sending, people are invited to create an account
 * to follow it.
 */
export default function SmartReportPage() {
  return (
    <>
      <section aria-labelledby="report-page-title">
        <div className="relative isolate overflow-hidden text-white">
          <Image
            src="/images/community/zamfara-roofless-classroom.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[center_40%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(20_20_20/0.88)_0%,rgb(28_28_28/0.72)_55%,rgb(70_0_6/0.62)_100%)]"
          />
          <Container className="pt-10 pb-14 [text-shadow:0_1px_14px_rgb(0_0_0/0.45)] sm:pt-14 sm:pb-16 lg:max-w-[80rem] lg:pt-16 lg:pb-20">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-2 text-base text-white/80 sm:text-lg">
                <li>
                  <Link href="/" className="transition-colors hover:text-white">
                    Home
                  </Link>
                </li>
                <li aria-hidden>
                  <ChevronRight className="size-4 sm:size-[1.125rem]" />
                </li>
                <li aria-current="page" className="font-medium text-white">
                  Smart report
                </li>
              </ol>
            </nav>
            <div className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
              <h1
                id="report-page-title"
                className="[font-family:Cambria,Georgia,serif] text-[2.5rem]/[3rem] font-medium text-balance sm:text-[3rem]/[3.625rem] lg:text-[3.25rem]/[3.875rem]"
              >
                Seen something? Report it.
              </h1>
              <p className="max-w-md text-[0.9375rem]/[1.7rem] text-white/80">
                An abandoned school, a road that washed away, a clinic that was
                never built. Tell us in a few minutes. No account needed.
              </p>
            </div>
          </Container>
        </div>
      </section>

      <section className="bg-[#f8f8fa] pb-40 lg:pb-44">
        <Container className="grid gap-6 pt-10 sm:pt-12 lg:max-w-[72rem] lg:grid-cols-[minmax(0,1fr)_18rem] lg:pt-14">
          <SmartReport mode="public" />
          <aside className="space-y-3 lg:pt-8">
            {POINTS.map((p, k) => (
              <div
                key={p.title}
                className="flex gap-3 rounded-[7px] bg-white p-4"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#fdf0f1] text-xs font-bold text-primary">
                  {k + 1}
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    {p.title}
                  </h2>
                  <p className="mt-0.5 text-xs/5 text-muted">{p.text}</p>
                </div>
              </div>
            ))}
            <p className="px-1 text-xs text-muted">
              Already tracking with us?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary hover:underline"
              >
                Log in
              </Link>{" "}
              to report from your account.
            </p>
          </aside>
        </Container>
      </section>
    </>
  );
}
