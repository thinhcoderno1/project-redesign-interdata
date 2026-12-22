"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./year-end-offer.module.css";

type CopyStatus = "idle" | "copied" | "error";

const actionLabels: Record<CopyStatus, string> = {
  idle: "Sao chép",
  copied: "Đã sao chép",
  error: "Thử lại",
};

export function YearEndCouponCopy({ code }: { code: string }) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  async function copyCode() {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    resetTimer.current = setTimeout(() => setStatus("idle"), 2000);
  }

  const Icon = status === "copied" ? Check : Copy;
  return (
    <div className={styles.couponRow}>
      <span className={styles.couponCode}>{code}</span>
      <button
        type="button"
        className={styles.copyButton}
        data-copied={status === "copied" || undefined}
        aria-label={`Sao chép mã ${code}`}
        onClick={copyCode}
      >
        <Icon size={16} aria-hidden="true" />
        <span aria-live="polite">{actionLabels[status]}</span>
      </button>
    </div>
  );
}
