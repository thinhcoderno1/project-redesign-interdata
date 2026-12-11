"use client";

import { useEffect, useState } from "react";
import flashStyles from "@/components/black-friday/flash-sale-offers.module.css";
import { splitCountdown } from "@/lib/flash-sale";
import styles from "./flash-sale.module.css";

const units = ["Ngày", "Giờ", "Phút", "Giây"];

export function CanhMeFlashSaleCountdown({
  slots,
}: {
  slots: { label: string; startsAt: string }[];
}) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let timer: number;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      if (slots.some(({ startsAt }) => Date.parse(startsAt) > time)) {
        timer = window.setTimeout(tick, 1000 - (time % 1000));
      }
    };
    timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, [slots]);

  const nextSlot =
    now === null
      ? slots[0]
      : slots.find(({ startsAt }) => Date.parse(startsAt) > now);
  const values =
    now === null
      ? null
      : splitCountdown(
          nextSlot
            ? Math.ceil((Date.parse(nextSlot.startsAt) - now) / 1000)
            : 0,
        );
  const heading = nextSlot
    ? `Đếm ngược đến khung ${nextSlot.label}`
    : "Đã qua giờ mở bán";
  const timerLabel =
    values && nextSlot
      ? `Khung ${nextSlot.label}, còn ${values.map((value, index) => `${Number(value)} ${units[index].toLowerCase()}`).join(", ")}`
      : heading;

  return (
    <div className={flashStyles.clock}>
      {!nextSlot && (
        <p className={`${flashStyles.clockHeading} ${styles.clockHeading}`}>
          {heading}
        </p>
      )}
      <div
        className={flashStyles.countdown}
        role="timer"
        aria-label={timerLabel}
      >
        {units.map((unit, index) => (
          <div key={unit} aria-hidden="true">
            <strong>{values?.[index] ?? "--"}</strong>
            <span>{unit}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
