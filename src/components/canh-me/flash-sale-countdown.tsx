"use client";

import flashStyles from "@/components/black-friday/flash-sale-offers.module.css";
import { canhMeSaleSlots } from "@/data/canh-me-flash-sale";
import { splitCountdown } from "@/lib/flash-sale";
import { useCanhMeSaleClock } from "./flash-sale-release";
import styles from "./flash-sale.module.css";

const units = ["Ngày", "Giờ", "Phút", "Giây"];

export function CanhMeFlashSaleCountdown() {
  const { release, remainingSeconds } = useCanhMeSaleClock();
  const [morning, afternoon] = canhMeSaleSlots;
  const ended = release?.status === "ended";
  let heading = `Đếm ngược đến khung ${morning.label}`;
  if (release?.status === "live") {
    heading = release.nextStartsAt
      ? `Khung ${morning.label} đang diễn ra · Tiếp theo ${afternoon.label}`
      : `Khung ${afternoon.label} đang diễn ra`;
  }
  if (ended) heading = "Flash Sale đã kết thúc";
  const values =
    ended || remainingSeconds !== null
      ? splitCountdown(remainingSeconds ?? 0)
      : null;
  const timerLabel =
    values && !ended
      ? `${heading}, còn ${values.map((value, index) => `${Number(value)} ${units[index].toLowerCase()}`).join(", ")}`
      : heading;

  return (
    <div className={flashStyles.clock}>
      {release && release.status !== "upcoming" && (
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
