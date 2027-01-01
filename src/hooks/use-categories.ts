"use client";

import { useEffect, useState } from "react";

import { call, listCategories } from "@/lib/api";

type Category = { id: number; name: string };

/**
 * The campaign categories: the ones the server already read, or, if it
 * couldn't, read here.
 */
export function useCategories(given: Category[]) {
  const [found, setFound] = useState<Category[]>([]);
  const missing = given.length === 0;

  useEffect(() => {
    if (!missing) return;
    let live = true;
    void call(listCategories({ query: { type: "campaign" } })).then((r) => {
      if (live && r.ok)
        setFound(r.body.data.map((c) => ({ id: c.id, name: c.name.trim() })));
    });
    return () => {
      live = false;
    };
  }, [missing]);

  return missing ? found : given;
}
