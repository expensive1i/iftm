"use client";

import { useEffect, useState } from "react";

import { call, listLgas, listStates } from "@/lib/api";
import { titleCase } from "@/lib/utils";

type Option = { value: string; label: string };

const MISSING =
  "We don’t have the districts for this area yet, so it can’t be chosen.";

/** The states of a country, and the districts of the chosen state. */
export function usePlaces(country?: number, state?: number) {
  // Each answer keeps the id it's for, so a late one is never shown for
  // another country or state.
  const [states, setStates] = useState<Loaded>();
  const [lgas, setLgas] = useState<Loaded>();

  useEffect(() => {
    if (!country) return;
    let live = true;
    void call(listStates({ query: { country_id: country } })).then((r) => {
      if (!live) return;
      setStates({
        of: country,
        error: r.ok ? undefined : r.message,
        list: r.ok
          ? r.body.data.map((s) => ({
              value: String(s.id),
              label: titleCase(s.state_name),
            }))
          : [],
      });
    });
    return () => {
      live = false;
    };
  }, [country]);

  useEffect(() => {
    if (!state) return;
    let live = true;
    void call(listLgas({ query: { state_id: state } })).then((r) => {
      if (!live) return;
      setLgas({
        of: state,
        error: r.ok ? undefined : r.message,
        list: r.ok
          ? r.body.data.map((l) => ({
              value: String(l.id),
              label: titleCase(l.lga_name),
            }))
          : [],
      });
    });
    return () => {
      live = false;
    };
  }, [state]);

  const s = states?.of === country ? states : undefined;
  const l = lgas?.of === state ? lgas : undefined;
  const problem = [s, l]
    .filter((x) => x && !x.list.length)
    .map((x) => x?.error ?? MISSING)[0];

  return {
    states: s?.list ?? [],
    lgas: l?.list ?? [],
    loading: !!country && !s,
    problem,
  };
}

type Loaded = { of: number; list: Option[]; error?: string };
