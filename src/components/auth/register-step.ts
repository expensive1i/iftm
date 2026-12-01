"use client";

import { useSyncExternalStore } from "react";

/*
 * The sign-up step, shared so the right-hand panel (which lives in the auth
 * layout, outside the form) can slide along with the form.
 */
let step = 0;
const subs = new Set<() => void>();

export function setRegisterStep(next: number) {
  step = next;
  subs.forEach((f) => f());
}

export function useRegisterStep() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => step,
    () => 0,
  );
}
