"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { cyberMondayEndsAt } from "@/data/promotions";

export function HomepageCampaignExpiry({ serverNow }: { serverNow: number }) {
  const router = useRouter();
  const checkedLocalDeadline = useRef(false);

  useEffect(() => {
    const mountedAt = Date.now();
    const startedAt = performance.now();
    let finished = false;

    function tick() {
      if (finished) return;
      window.clearTimeout(timer);

      const clientNow = Date.now();
      const elapsed = Math.max(
        performance.now() - startedAt,
        clientNow - mountedAt,
      );
      const milliseconds = cyberMondayEndsAt - serverNow - elapsed;
      if (milliseconds <= 0) {
        finished = true;
        router.refresh();
        return;
      }

      // Browser history can restore a pre-cutoff server snapshot after midnight.
      if (!checkedLocalDeadline.current && clientNow >= cyberMondayEndsAt) {
        checkedLocalDeadline.current = true;
        router.refresh();
      }

      timer = window.setTimeout(tick, Math.min(milliseconds, 2_147_483_647));
    }

    let timer = window.setTimeout(tick, 0);
    window.addEventListener("pageshow", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router, serverNow]);

  return null;
}
