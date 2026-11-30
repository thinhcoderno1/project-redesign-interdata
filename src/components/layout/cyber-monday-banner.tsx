"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, X } from "lucide-react";
import { PromotionGroupLinks } from "@/components/shared/promotion-group-links";
import theme from "@/components/shared/cyber-monday-theme.module.css";
import { cyberMondayGiveawayEndsAt } from "@/data/promotions";
import { splitCountdown } from "@/lib/flash-sale";
import styles from "./cyber-monday-banner.module.css";

const seenKey = "interdata:cyber-monday-2026:seen";

export function CyberMondayBanner() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  useEffect(() => {
    const banner = dialog.current;
    if (!banner) return;

    const { navigation } = window as Window & {
      navigation?: { activation?: NavigationActivation | null };
    };
    const showsStandardHomepage = () =>
      document.querySelector("main[data-standard-homepage]") !== null;
    // The shared layout stays mounted when the homepage refreshes at midnight.
    const homepageObserver = new MutationObserver(() => {
      if (showsStandardHomepage()) banner.close();
    });
    let timer: number | undefined;
    const stopWatchingBanner = () => {
      homepageObserver.disconnect();
      window.clearTimeout(timer);
    };

    function updateCountdown() {
      window.clearTimeout(timer);
      if (!banner?.open) return;

      const milliseconds = cyberMondayGiveawayEndsAt - Date.now();
      setRemainingSeconds(Math.max(0, Math.ceil(milliseconds / 1000)));
      if (milliseconds > 0) {
        timer = window.setTimeout(updateCountdown, milliseconds % 1000 || 1000);
      }
    }

    const showBanner = (newVisit: boolean) => {
      if (showsStandardHomepage()) return;

      if (!banner.open) {
        try {
          if (!newVisit && sessionStorage.getItem(seenKey)) return;
          sessionStorage.setItem(seenKey, "1");
        } catch {
          // The shared layout still keeps the banner closed on client navigation.
        }
        banner.showModal();
      }

      window.clearTimeout(timer);
      timer = window.setTimeout(updateCountdown, 0);
      homepageObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    };

    banner.addEventListener("close", stopWatchingBanner);

    const activation = navigation?.activation;
    const [timing] = performance.getEntriesByType(
      "navigation",
    ) as PerformanceNavigationTiming[];
    const newVisit = activation
      ? activation.navigationType !== "reload" && activation.from === null
      : timing?.type === "navigate" &&
        (!document.referrer ||
          new URL(document.referrer).origin !== window.location.origin);

    showBanner(newVisit);

    function handlePageShow(event: PageTransitionEvent) {
      const restored = navigation?.activation;
      // A document restored from the browser cache keeps its React layout.
      if (
        event.persisted &&
        restored?.navigationType === "traverse" &&
        restored.from === null
      ) {
        showBanner(true);
      } else {
        updateCountdown();
      }
    }

    window.addEventListener("pageshow", handlePageShow);
    document.addEventListener("visibilitychange", updateCountdown);
    return () => {
      stopWatchingBanner();
      banner.removeEventListener("close", stopWatchingBanner);
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("visibilitychange", updateCountdown);
    };
  }, []);

  const [days, hours, minutes, seconds] = splitCountdown(remainingSeconds ?? 0);
  const totalHours = String(Number(days) * 24 + Number(hours)).padStart(2, "0");

  return (
    <dialog
      ref={dialog}
      className={`${styles.dialog} ${theme.palette}`}
      closedby="any"
      aria-labelledby="cyber-monday-banner-title"
      aria-describedby="cyber-monday-banner-offer cyber-monday-banner-hours"
    >
      <button
        type="button"
        className={styles.close}
        aria-label="Đóng thông báo khuyến mãi"
        onClick={() => dialog.current?.close()}
      >
        <X size={22} aria-hidden="true" />
      </button>
      <div className={styles.content}>
        <h2 id="cyber-monday-banner-title">
          CYBER <span className={theme.titleAccent}>MONDAY</span>{" "}
          <span className={styles.date}>30.11</span>
        </h2>
        <p className={styles.offer} id="cyber-monday-banner-offer">
          InterData Tặng FREE
          <br />
          <strong>10 VPS AMD</strong> - <strong>10 VPS PLATINUM</strong> -{" "}
          <strong>10 TÊN MIỀN .COM</strong>
        </p>
        <div className={styles.schedule}>
          <p className={styles.hours} id="cyber-monday-banner-hours">
            <Clock size={16} aria-hidden="true" />
            <span>Khung giờ: 15h - 20h</span>
          </p>
          {remainingSeconds === 0 ? (
            <span className={styles.expired} role="status">
              Đã hết giờ
            </span>
          ) : (
            <span
              className={styles.countdown}
              role="timer"
              aria-live="off"
              aria-label={
                remainingSeconds === null
                  ? "Thời gian còn lại đến 20H"
                  : `Còn ${totalHours} giờ, ${minutes} phút, ${seconds} giây`
              }
            >
              <span className={styles.countdownLabel} aria-hidden="true">
                Còn
              </span>
              <span aria-hidden="true">
                {remainingSeconds === null
                  ? "--:--:--"
                  : `${totalHours}:${minutes}:${seconds}`}
              </span>
            </span>
          )}
        </div>
        <div className={styles.groups}>
          <p>THAM GIA NHÓM ƯU ĐÃI ĐỂ NHẬN NGAY</p>
          <PromotionGroupLinks />
        </div>
      </div>
    </dialog>
  );
}
