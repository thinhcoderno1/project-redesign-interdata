"use client";

import flashStyles from "@/components/black-friday/flash-sale-offers.module.css";
import { canhMeSaleSlots } from "@/data/canh-me-flash-sale";
import { splitCountdown } from "@/lib/flash-sale";
import { useCanhMeSaleClock, useCanhMeSaleOffers } from "./flash-sale-release";
import styles from "./flash-sale.module.css";

const units = ["Ngày", "Giờ", "Phút", "Giây"];
const [morning, afternoon] = canhMeSaleSlots;
const afternoonEndTime = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
}).format(new Date(afternoon.endsAt));

export function CanhMeFlashSaleCountdown() {
  const { release, remainingSeconds } = useCanhMeSaleClock();
  const { status } = useCanhMeSaleOffers();
  const live = status === "live";
  const ended = status === "ended";
  const morningLive = live && Boolean(release?.nextStartsAt);
  const waitingForAfternoon =
    status === "upcoming" &&
    (release?.startsAt === afternoon.startsAt || release?.status === "live");
  let heading = `Đếm ngược đến khung ${waitingForAfternoon ? afternoon.label : morning.label}`;
  if (live) {
    heading = morningLive
      ? `Khung ${morning.label} đang diễn ra · Tiếp theo ${afternoon.label}`
      : `Flash Sale kết thúc lúc ${afternoonEndTime}`;
  }
  if (ended) heading = "Flash Sale đã kết thúc";
  const countingDown = !morningLive && !ended;
  const countdownSeconds = countingDown ? remainingSeconds : 0;
  const values =
    countdownSeconds === null ? null : splitCountdown(countdownSeconds);
  const timerLabel =
    countingDown && values
      ? `${heading}, còn ${values.map((value, index) => `${Number(value)} ${units[index].toLowerCase()}`).join(", ")}`
      : heading;

  return (
    <div className={flashStyles.clock}>
      {(live || ended) && (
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
