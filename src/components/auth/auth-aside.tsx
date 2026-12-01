"use client";

import { usePathname } from "next/navigation";

import { AuthShowcase } from "@/components/auth/auth-showcase";
import { RegisterShowcase } from "@/components/auth/register-showcase";

/** The right-hand panel of the auth pages: its own design on sign-up. */
export function AuthAside() {
  const path = usePathname();
  return path?.startsWith("/register") ? (
    <RegisterShowcase />
  ) : (
    <AuthShowcase />
  );
}
