"use client";

import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { splitCountdown } from "@/lib/flash-sale";
import styles from "./year-end-offer.module.css";

const units = ["ngày", "giờ", "phút", "giây"];
const deadlineFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function YearEndOfferCountdown({ endsAt }: { endsAt: number }) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  useEffect(() => {
    function tick() {
      window.clearTimeout(timer);
      const milliseconds = endsAt - Date.now();
      setRemainingSeconds(Math.max(0, Math.ceil(milliseconds / 1000)));
      if (milliseconds > 0) {
        timer = window.setTimeout(tick, milliseconds % 1000 || 1000);
      }
    }

    let timer = window.setTimeout(tick, 0);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pageshow", tick);
    };
  }, [endsAt]);

  const expired = remainingSeconds === 0;
  const values = remainingSeconds ? splitCountdown(remainingSeconds) : null;
  const lastActiveMoment = new Date(endsAt - 1);
  let label = "Hạn ưu đãi";
  if (values) label = "Ưu đãi kết thúc sau";
  if (expired) label = "Ưu đãi đã kết thúc";

  return (
    <div
      className={`${styles.countdown}${expired ? ` ${styles.expired}` : ""}`}
    >
      <p className={styles.countdownLabel} aria-live="polite">
        <Clock size={16} aria-hidden="true" />
        {label}
      </p>
      {values && (
        <div
          className={styles.countdownUnits}
          role="timer"
          aria-label={`Còn ${values.map((value, index) => `${Number(value)} ${units[index]}`).join(", ")}`}
        >
          {units.map((unit, index) => (
            <div className={styles.countdownUnit} key={unit} aria-hidden="true">
              <strong>{values[index]}</strong>
              <span>{unit}</span>
            </div>
          ))}
        </div>
      )}
      {remainingSeconds === null && (
        <p className={styles.deadline}>
          Hết ngày{" "}
          <time dateTime={lastActiveMoment.toISOString()}>
            {deadlineFormatter.format(lastActiveMoment)}
          </time>{" "}
          (giờ Việt Nam)
        </p>
      )}
    </div>
  );
}
