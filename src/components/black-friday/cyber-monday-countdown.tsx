"use client";

import { Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cyberMondayEndsAt } from "@/data/promotions";
import { splitCountdown } from "@/lib/flash-sale";
import styles from "./black-friday.module.css";

export function CyberMondayCountdown({
  serverNow,
  onHomepage,
}: {
  serverNow: number;
  onHomepage: boolean;
}) {
  const router = useRouter();
  const checkedLocalDeadline = useRef(false);
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Math.ceil((cyberMondayEndsAt - serverNow) / 1000)),
  );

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
      setRemaining(Math.max(0, Math.ceil(milliseconds / 1000)));

      if (milliseconds <= 0) {
        finished = true;
        if (onHomepage) router.refresh();
        return;
      }

      // Browser history can restore a pre-cutoff server snapshot after midnight.
      if (!checkedLocalDeadline.current && clientNow >= cyberMondayEndsAt) {
        checkedLocalDeadline.current = true;
        router.refresh();
      }

      timer = window.setTimeout(tick, milliseconds % 1000 || 1000);
    }

    let timer = window.setTimeout(tick, 0);
    window.addEventListener("pageshow", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [onHomepage, router, serverNow]);

  const [days, hours, minutes, seconds] = splitCountdown(remaining);
  const totalHours = String(Number(days) * 24 + Number(hours)).padStart(2, "0");

  return (
    <div className={styles.heroCountdown}>
      <span className={styles.heroCountdownLabel}>
        <Clock size={16} aria-hidden="true" /> SẮP KẾT THÚC
      </span>
      <span
        className={styles.heroCountdownTime}
        role="timer"
        aria-live="off"
        aria-label={`${totalHours} giờ, ${minutes} phút, ${seconds} giây`}
      >
        {totalHours}:{minutes}:{seconds}
      </span>
    </div>
  );
}
