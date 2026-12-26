"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LedNumber } from "./led-number";
import type { HomePromotionCode } from "@/data/home-promotion";
import { trackPromo } from "@/lib/promo-tracking";
import { useRemainingMinutes } from "@/lib/use-clock";
import styles from "./promotion-banner.module.css";

export function PromotionBannerMain({
  codes,
  plansHref,
}: {
  codes: HomePromotionCode[];
  plansHref: string;
}) {
  const [selected, setSelected] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const codeText = useRef<HTMLElement>(null);
  const plansLink = useRef<HTMLAnchorElement>(null);
  const { code, percent, hint } = codes[selected];
  const copied = copiedCode === code;

  // The link replaces the focused button, so keyboard focus has to move along.
  useEffect(() => {
    if (copied) plansLink.current?.focus({ preventScroll: true });
  }, [copied]);

  function selectCode(index: number) {
    if (index === selected) return;
    setSelected(index);
    setCopiedCode(null);
    trackPromo({ event: "promo_select_code", promo_code: codes[index].code });
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      trackPromo({ event: "promo_copy_code", promo_code: code });
    } catch {
      // Copying is blocked: select the code so the visitor can copy it by hand.
      if (codeText.current)
        window.getSelection()?.selectAllChildren(codeText.current);
    }
  }

  const trackPlans = () =>
    trackPromo({ event: "promo_go_to_plans", promo_code: code });

  return (
    <div className={styles.main}>
      <h2 className={styles.headline}>
        <span className={styles.percent}>{percent}%</span>
        <span className={styles.headlineText}>
          <span className={styles.title}>
            Đăng ký mới,
            <br />
            giảm ngay
          </span>
          <span className={styles.scope}>
            VPS, Cloud Server nguyên giá, từ&nbsp;1&nbsp;năm
          </span>
        </span>
      </h2>
      <div className={styles.action}>
        <div
          className={styles.toggle}
          role="group"
          aria-label="Chọn mã giảm giá"
        >
          {codes.map((item, index) => (
            <button
              key={item.code}
              type="button"
              className={styles.option}
              aria-pressed={index === selected}
              onClick={() => selectCode(index)}
            >
              {item.percent}% {item.term}
            </button>
          ))}
        </div>
        {copied ? (
          <Link
            ref={plansLink}
            href={plansHref}
            className={styles.cta}
            onClick={trackPlans}
            onAuxClick={(event) => {
              if (event.button === 1) trackPlans();
            }}
          >
            Chọn gói VPS
            <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
          </Link>
        ) : (
          <button type="button" className={styles.cta} onClick={copyCode}>
            Lấy mã giảm {percent}%
            <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
          </button>
        )}
        <p className={styles.note} aria-live="polite">
          {!copied && <span>{hint}.</span>}{" "}
          <span>
            {copied ? "Đã sao chép mã" : "Mã"}{" "}
            <strong ref={codeText}>{code}</strong>
          </span>
        </p>
      </div>
    </div>
  );
}

export function PromotionClock({ endsAt }: { endsAt: number }) {
  const minutes = useRemainingMinutes(endsAt);
  const units: [number | null, string][] =
    minutes === null
      ? [
          [null, "ngày"],
          [null, "giờ"],
          [null, "phút"],
        ]
      : [
          [Math.min(99, Math.floor(minutes / 1440)), "ngày"],
          [Math.floor(minutes / 60) % 24, "giờ"],
          [minutes % 60, "phút"],
        ];

  return (
    <div
      className={styles.clock}
      role="timer"
      aria-label="Thời gian còn lại của ưu đãi"
    >
      <div className={styles.clockLabel}>
        <span className={styles.clockPrefix}>Ưu đãi </span>còn
      </div>
      <div className={styles.units}>
        {units.map(([value, unit]) => (
          <div key={unit} className={styles.unit}>
            <LedNumber value={value} />
            {unit}
          </div>
        ))}
      </div>
    </div>
  );
}
