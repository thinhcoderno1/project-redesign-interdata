"use client";

import { useEffect, useState } from "react";
import type { TimedSaleRelease } from "@/lib/flash-sale";

export function useTimedSaleRelease<Release extends TimedSaleRelease>(
  endpoint: string,
) {
  const [release, setRelease] = useState<Release | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [boundaryReached, setBoundaryReached] = useState(false);
  const [syncFailed, setSyncFailed] = useState(false);

  useEffect(() => {
    let clock: {
      serverNow: number;
      measuredAt: number;
      deadline: number | null;
      refreshAt: number | null;
    } | null = null;
    let stopped = false;
    let request: AbortController | null = null;
    let lastAttempt = -Infinity;

    async function sync() {
      if (request || stopped) return;
      const controller = new AbortController();
      request = controller;
      lastAttempt = performance.now();
      const timeout = window.setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch(endpoint, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Unable to load Flash Sale");
        const data: Release = await response.json();
        const startsAt = Date.parse(data.startsAt);
        if (!Number.isFinite(startsAt) || !Number.isFinite(data.serverNow))
          throw new Error("Invalid Flash Sale clock");
        if (controller.signal.aborted) return;
        let deadline = NaN;
        if (data.status === "upcoming") deadline = startsAt;
        if (data.status === "live") {
          deadline = Date.parse(data.nextStartsAt ?? data.endsAt ?? "");
        }
        const transition = Date.parse(data.nextTransitionAt ?? "");
        const timedDeadline = Number.isFinite(deadline) ? deadline : null;
        clock = {
          serverNow: data.serverNow,
          measuredAt: performance.now(),
          deadline: timedDeadline,
          refreshAt: Number.isFinite(transition) ? transition : timedDeadline,
        };
        setRelease(data);
        setBoundaryReached(
          clock.refreshAt !== null && data.serverNow >= clock.refreshAt,
        );
        setRemainingSeconds(
          clock.deadline === null
            ? null
            : Math.max(0, Math.ceil((clock.deadline - data.serverNow) / 1000)),
        );
        setSyncFailed(false);
      } catch {
        if (!stopped) setSyncFailed(true);
      } finally {
        window.clearTimeout(timeout);
        request = null;
      }
    }

    function tick() {
      const elapsed = performance.now();
      let atBoundary = false;
      if (clock) {
        // The server controls each release. The monotonic clock advances the
        // countdown and closes a round even if the next request is delayed.
        const now = clock.serverNow + elapsed - clock.measuredAt;
        if (clock.deadline !== null) {
          setRemainingSeconds(
            Math.max(0, Math.ceil((clock.deadline - now) / 1000)),
          );
        }
        atBoundary = clock.refreshAt !== null && now >= clock.refreshAt;
      }
      setBoundaryReached(atBoundary);
      const retryAfter = !clock || atBoundary ? 1000 : 30000;
      const reachedBoundary =
        clock && atBoundary && lastAttempt < clock.measuredAt;
      if (reachedBoundary || elapsed - lastAttempt >= retryAfter) void sync();
    }

    function resume() {
      if (document.visibilityState === "visible") void sync();
    }
    void sync();
    const timer = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    return () => {
      stopped = true;
      request?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", resume);
    };
  }, [endpoint]);

  return { release, remainingSeconds, boundaryReached, syncFailed };
}
