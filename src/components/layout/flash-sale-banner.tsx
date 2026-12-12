"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, X } from "lucide-react";
import { PromotionGroupLink } from "@/components/shared/promotion-group-links";
import { flashSale1212SecondStartsAt } from "@/data/promotions";
import { splitCountdown } from "@/lib/flash-sale";
import styles from "./flash-sale-banner.module.css";

const startsAt = Date.parse(flashSale1212SecondStartsAt);
const countdownUnits = ["Ngày", "Giờ", "Phút", "Giây"];

export function FlashSaleBanner() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  useEffect(() => {
    const banner = dialog.current;
    if (!banner) return;

    let timer: number | undefined;
    const stopCountdown = () => window.clearTimeout(timer);

    const updateCountdown = () => {
      stopCountdown();
      if (!banner.open) return;

      const milliseconds = startsAt - Date.now();
      setRemainingSeconds(Math.max(0, Math.ceil(milliseconds / 1000)));
      if (milliseconds > 0) {
        timer = window.setTimeout(updateCountdown, milliseconds % 1000 || 1000);
      }
    };

    const showBanner = () => {
      if (!banner.open) banner.showModal();
      stopCountdown();
      timer = window.setTimeout(updateCountdown, 0);
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      // A back/forward cache restore can revisit this document without remounting it.
      if (event.persisted) showBanner();
    };

    banner.addEventListener("close", stopCountdown);
    window.addEventListener("pageshow", handlePageShow);
    document.addEventListener("visibilitychange", updateCountdown);
    showBanner();

    return () => {
      stopCountdown();
      banner.removeEventListener("close", stopCountdown);
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("visibilitychange", updateCountdown);
    };
  }, []);

  const countdown =
    remainingSeconds === null ? null : splitCountdown(remainingSeconds);
  const countdownLabel = countdown
    ? `Còn ${countdown.map((value, index) => `${Number(value)} ${countdownUnits[index].toLowerCase()}`).join(", ")}`
    : "Thời gian còn lại đến giờ mở bán";

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="flash-sale-1212-title"
      aria-describedby="flash-sale-1212-last-chance flash-sale-1212-price flash-sale-1212-extra"
    >
      <button
        type="button"
        className={styles.close}
        aria-label="Đóng banner Flash Sale"
        onClick={() => dialog.current?.close()}
      >
        <X size={22} aria-hidden="true" />
      </button>

      <div className={styles.content}>
        <div className={styles.promotion}>
          <p id="flash-sale-1212-last-chance" className={styles.lastChance}>
            CƠ HỘI CUỐI CÙNG
          </p>
          <h2 id="flash-sale-1212-title" className={styles.title}>
            FLASH SALE <span>12.12</span>
          </h2>
          <p id="flash-sale-1212-price" className={styles.price}>
            ĐỒNG GIÁ VPS <strong>12K</strong>
          </p>
          <div id="flash-sale-1212-extra" className={styles.offers}>
            <p>
              TẶNG ĐẾN <strong>50GB SSD</strong>
            </p>
            <p>
              CÙNG NHIỀU DEALS HẤP DẪN ĐẾN <strong>80%</strong>
            </p>
          </div>

          <div className={styles.schedule}>
            <p className={styles.opensAt}>
              <Clock size={16} aria-hidden="true" />
              <span>
                {remainingSeconds === 0 && "Đã đến giờ mở bán · "}
                <time dateTime={flashSale1212SecondStartsAt}>15H</time>
                {" · Ngày 12/12/2026"}
              </span>
            </p>
            <div
              className={styles.timer}
              role="timer"
              aria-label={countdownLabel}
            >
              {countdownUnits.map((unit, index) => (
                <div key={unit} className={styles.timeUnit} aria-hidden="true">
                  <strong>{countdown?.[index] ?? "--"}</strong>
                  <span>{unit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.zalo}>
          <p>SĂN TẠI</p>
          <PromotionGroupLink group="Zalo" label="Nhóm Zalo InterData" />
        </div>
      </div>
    </dialog>
  );
}
