"use client";

import { useEffect, useRef } from "react";
import { Clock, X } from "lucide-react";
import { PromotionGroupLinks } from "@/components/shared/promotion-group-links";
import theme from "@/components/shared/cyber-monday-theme.module.css";
import styles from "./cyber-monday-banner.module.css";

const seenKey = "interdata:cyber-monday-2026:seen";

export function CyberMondayBanner() {
  const dialog = useRef<HTMLDialogElement>(null);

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
    const stopWatchingHomepage = () => homepageObserver.disconnect();

    const showBanner = (newVisit: boolean) => {
      if (banner.open || showsStandardHomepage()) return;

      try {
        if (!newVisit && sessionStorage.getItem(seenKey)) return;
        sessionStorage.setItem(seenKey, "1");
      } catch {
        // The shared layout still keeps the banner closed on client navigation.
      }

      banner.showModal();
      homepageObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    };

    banner.addEventListener("close", stopWatchingHomepage);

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
      }
    }

    window.addEventListener("pageshow", handlePageShow);
    return () => {
      stopWatchingHomepage();
      banner.removeEventListener("close", stopWatchingHomepage);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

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
        <p className={styles.hours} id="cyber-monday-banner-hours">
          <Clock size={16} aria-hidden="true" />
          <span>Khung giờ: 15h - 20h</span>
        </p>
        <div className={styles.groups}>
          <p>THAM GIA NHÓM ƯU ĐÃI ĐỂ NHẬN NGAY</p>
          <PromotionGroupLinks />
        </div>
      </div>
    </dialog>
  );
}
