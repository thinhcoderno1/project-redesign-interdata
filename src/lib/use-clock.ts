"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  // Background tabs throttle timers and browser history can restore old pages.
  document.addEventListener("visibilitychange", onChange);
  window.addEventListener("pageshow", onChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
    window.removeEventListener("pageshow", onChange);
  };
}
const subscribeNever = () => () => {};

/** Always false on the server and during hydration, then follows the clock. */
export function useExpired(endsAt: number | null) {
  return useSyncExternalStore(
    endsAt === null ? subscribeNever : subscribe,
    () => endsAt !== null && Date.now() >= endsAt,
    () => false,
  );
}

/** Whole minutes left, or null on the server and during hydration. */
export function useRemainingMinutes(endsAt: number) {
  return useSyncExternalStore(
    subscribe,
    () => Math.max(0, Math.floor((endsAt - Date.now()) / 60_000)),
    () => null,
  );
}
