"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

/**
 * Between log in and register: keeps the page you were on your way to
 * (?next=…), so you still get there whichever way you sign in.
 */
export function SwitchLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      onNavigate={(e) => {
        if (!window.location.search) return;
        e.preventDefault();
        router.push(href + window.location.search);
      }}
      {...props}
    />
  );
}
