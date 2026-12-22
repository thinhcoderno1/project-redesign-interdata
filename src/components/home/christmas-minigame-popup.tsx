"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Cloud,
  Gift,
  Hourglass,
  Server,
  Snowflake,
  TicketPercent,
  X,
} from "lucide-react";
import { christmasMinigameEndsAt } from "@/data/promotions";
import { splitCountdown } from "@/lib/flash-sale";
import styles from "./christmas-minigame-popup.module.css";

const dismissalKey = "interdata:christmas-minigame-2026:dismissed";
const countdownUnits = ["Ngày", "Giờ", "Phút", "Giây"];
const prizes = [
  { name: "CLOUD PLATINUM", icon: Cloud, tone: "ice" },
  { name: "VPS AMD", icon: Server, tone: "pine" },
  { name: "VPS PLATINUM", icon: Server, tone: "berry" },
] as const;

function wasDismissed() {
  try {
    return sessionStorage.getItem(dismissalKey) === "1";
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    sessionStorage.setItem(dismissalKey, "1");
  } catch {
    // Closing the dialog still works when browser storage is unavailable.
  }
}

export function ChristmasMinigamePopup() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  useEffect(() => {
    const popup = dialog.current;
    if (!popup || Date.now() >= christmasMinigameEndsAt || wasDismissed())
      return;

    let timer: number | undefined;
    const stopCountdown = () => window.clearTimeout(timer);
    const tick = () => {
      stopCountdown();
      if (!popup.open) return;

      const remaining = christmasMinigameEndsAt - Date.now();
      if (remaining <= 0) {
        popup.close();
        return;
      }

      setRemainingSeconds(Math.ceil(remaining / 1000));
      timer = window.setTimeout(tick, remaining % 1000 || 1000);
    };

    const start = window.setTimeout(() => {
      if (Date.now() >= christmasMinigameEndsAt) return;
      popup.showModal();
      tick();
    }, 0);

    popup.addEventListener("close", stopCountdown);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    return () => {
      window.clearTimeout(start);
      stopCountdown();
      popup.removeEventListener("close", stopCountdown);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pageshow", tick);
    };
  }, []);

  const countdown =
    remainingSeconds === null ? null : splitCountdown(remainingSeconds);
  const countdownLabel = countdown
    ? `Còn ${countdown.map((value, index) => `${Number(value)} ${countdownUnits[index].toLowerCase()}`).join(", ")}`
    : "Thời gian còn lại";

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="christmas-minigame-title"
      aria-describedby="christmas-minigame-deadline christmas-minigame-availability"
      closedby="any"
      onClose={rememberDismissal}
    >
      <button
        type="button"
        className={styles.close}
        aria-label="Đóng popup Minigame Giáng Sinh"
        onClick={() => dialog.current?.close()}
      >
        <X size={20} aria-hidden="true" />
      </button>

      <div className={styles.content}>
        <div className={styles.hero}>
          <div className={styles.heroContent}>
            <p className={styles.campaign}>
              <Snowflake size={16} aria-hidden="true" />
              Minigame InterData
            </p>
            <h2 id="christmas-minigame-title" className={styles.title}>
              <span>Vượt ải Giáng Sinh</span>
              <span>Tích điểm săn quà</span>
            </h2>
            <div className={styles.schedule}>
              <p id="christmas-minigame-deadline" className={styles.deadline}>
                <CalendarDays size={16} aria-hidden="true" />
                <span>
                  Đến hết <time dateTime="2026-12-25">25/12/2026</time> · Giờ
                  Việt Nam
                </span>
              </p>
              <div
                className={styles.timer}
                role="timer"
                aria-label={countdownLabel}
              >
                {countdownUnits.map((unit, index) => (
                  <div
                    className={styles.timeUnit}
                    key={unit}
                    aria-hidden="true"
                  >
                    <strong>{countdown?.[index] ?? "--"}</strong>
                    <span>{unit}</span>
                  </div>
                ))}
              </div>
              <p
                id="christmas-minigame-availability"
                className={styles.availability}
              >
                <Hourglass size={15} aria-hidden="true" />
                <span>ƯU ĐÃI CÓ HẠN - CÓ THỂ KẾT THÚC SỚM</span>
              </p>
            </div>
          </div>
        </div>

        <div className={styles.rewards}>
          <h3 className={styles.rewardsTitle}>
            <span className={styles.giftIcon} aria-hidden="true">
              <Gift size={19} />
            </span>
            Giải thưởng nổi bật
          </h3>
          <ul className={styles.prizes} role="list">
            {prizes.map(({ name, icon: Icon, tone }) => (
              <li className={styles.prize} data-tone={tone} key={name}>
                <Snowflake className={styles.ornament} aria-hidden="true" />
                <div className={styles.prizeInfo}>
                  <div className={styles.prizeHeading}>
                    <Icon size={17} aria-hidden="true" />
                    <span>{name}</span>
                  </div>
                  <p className={styles.specs}>2 vCPU - 2GB RAM - 30GB SSD</p>
                </div>
                <strong className={styles.rewardValue}>FREE</strong>
              </li>
            ))}
            <li className={styles.prize} data-tone="gold">
              <Snowflake className={styles.ornament} aria-hidden="true" />
              <div className={styles.prizeHeading}>
                <TicketPercent size={17} aria-hidden="true" />
                <span>VOUCHER</span>
              </div>
              <strong className={styles.rewardValue}>88% / 70% / 60%</strong>
            </li>
          </ul>
          <a
            className={styles.cta}
            href="https://giangsinh.interdeals.vn/"
            onClick={() => {
              rememberDismissal();
              dialog.current?.close();
            }}
          >
            THAM GIA NGAY <ArrowUpRight size={19} aria-hidden="true" />
          </a>
        </div>
      </div>
    </dialog>
  );
}
