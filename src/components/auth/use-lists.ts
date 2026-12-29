"use client";

import { useEffect, useState } from "react";

import { languages as known } from "@/config/navigation";
import {
  call,
  listLanguages,
  listOrganizationTypes,
} from "@/lib/api";

/* The sign-up form's lists, from the API. Values are the API's ids. */
type Option = { value: string; label: string };
const ENGLISH: Option[] = [{ value: "1", label: "English" }];

/** Languages, and organisation types (empty until the platform adds some). */
export function useSignUpLists() {
  const [languages, setLanguages] = useState(ENGLISH);
  const [orgTypes, setOrgTypes] = useState<Option[]>([]);

  useEffect(() => {
    void call(listLanguages()).then((r) => {
      if (!r.ok || !r.body.data.length) return;
      setLanguages(
        r.body.data.map((l) => ({
          value: String(l.id),
          label: known.find((k) => k.code === l.short_name)?.label ?? l.name,
        })),
      );
    });
    void call(listOrganizationTypes()).then((r) => {
      if (r.ok)
        setOrgTypes(
          r.body.data.map((t) => ({ value: String(t.id), label: t.name })),
        );
    });
  }, []);

  return { languages, orgTypes };
}
