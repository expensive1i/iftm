"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import type { Person } from "@/lib/dashboard/sample";
import { useMe } from "@/lib/dashboard/me-store";

/** Opens someone's profile (your own page if it's you). */
export function PersonLink({
  person,
  className,
  children,
}: {
  person: Person;
  className?: string;
  children: ReactNode;
}) {
  const me = useMe().person.id;
  if (!person.id) return <span className={className}>{children}</span>;
  return (
    <Link
      href={person.id === me ? "/profile" : `/people/${person.id}`}
      className={className}
    >
      {children}
    </Link>
  );
}
