"use client";

import { mapPage, usePages, type Pages } from "@/hooks/use-pages";
import {
  call,
  listMyReports,
  listReports,
  type ListReportsData,
} from "@/lib/api";
import { useSession } from "@/lib/auth/session";
import { toReport, type LiveReport } from "@/lib/reports/live";

type Query = NonNullable<ListReportsData["query"]>;
export type Reports = Pages<LiveReport>;

const loadPublished = async (query: Query) =>
  mapPage(
    await call(listReports({ query }), "We couldn’t load the reports."),
    toReport,
  );

/** Reports our team has checked and published. */
export const useReports = (query: Query) => usePages(loadPublished, query);

const loadMine = async (query: { page?: number; per_page?: number }) =>
  mapPage(
    await call(listMyReports({ query }), "We couldn’t load your reports."),
    toReport,
  );

/** The reports you sent, whatever our team has decided. */
export function useMyReports() {
  const { status } = useSession();
  return usePages(loadMine, status === "in" ? { per_page: 10 } : null);
}
