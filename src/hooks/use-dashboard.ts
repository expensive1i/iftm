"use client";

import { mapOne, useOne } from "@/hooks/use-one";
import {
  adminGetDashboard,
  adminGetUserStats,
  call,
  type AdminGetDashboardData,
} from "@/lib/api";
import { count } from "@/lib/analytics/format";

type Query = Omit<
  NonNullable<AdminGetDashboardData["query"]>,
  "from" | "to"
> & {
  /** How far back "new" goes; a week if left out. */
  days?: number;
};

const load = async (asked: string) => {
  const { days, ...query } = JSON.parse(asked) as Query;
  const from = days && new Date(Date.now() - days * 86_400_000).toISOString();
  return mapOne(
    await call(
      adminGetDashboard({ query: { ...query, ...(from && { from }) } }),
      "We couldn’t load the figures.",
    ),
    (d) => d,
  );
};

/** The platform's main figures, for everywhere your role covers. */
export const useDashboard = (query: Query = {}) =>
  useOne(load, JSON.stringify(query));

const loadPeople = async () =>
  mapOne(
    await call(adminGetUserStats(), "We couldn’t load the figures."),
    (d) => d,
  );

/** How many people, by country. Not for moderators. */
export const usePeopleStats = () => useOne(loadPeople, "people");

/** A figure, or a dash until it's here. */
export const figure = (n: number | undefined) =>
  n === undefined ? "—" : count(n);
