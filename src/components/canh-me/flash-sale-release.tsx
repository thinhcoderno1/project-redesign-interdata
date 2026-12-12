"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { LockKeyhole } from "lucide-react";
import { CouponCopyButton } from "@/components/black-friday/coupon-copy-button";
import flashStyles from "@/components/black-friday/flash-sale-offers.module.css";
import { useTimedSaleRelease } from "@/components/shared/use-timed-sale-release";
import type {
  CanhMeSaleOffers,
  CanhMeSaleRelease,
} from "@/data/canh-me-flash-sale";

const SaleClockContext = createContext<{
  release: CanhMeSaleRelease | null;
  remainingSeconds: number | null;
}>({ release: null, remainingSeconds: null });

const SaleOffersContext = createContext<{
  offers: CanhMeSaleOffers | null;
  ended: boolean;
}>({ offers: null, ended: false });

export function CanhMeSaleProvider({ children }: { children: ReactNode }) {
  const { release, remainingSeconds } = useTimedSaleRelease<CanhMeSaleRelease>(
    "/api/canh-me-flash-sale/",
  );
  const live = release?.status === "live" && remainingSeconds !== 0;
  const ended =
    release?.status === "ended" ||
    (release?.status === "live" &&
      !release.nextStartsAt &&
      remainingSeconds === 0);
  const offers = live ? release.offers : null;
  const saleOffers = useMemo(() => ({ offers, ended }), [offers, ended]);

  return (
    <SaleClockContext.Provider value={{ release, remainingSeconds }}>
      <SaleOffersContext.Provider value={saleOffers}>
        {children}
      </SaleOffersContext.Provider>
    </SaleClockContext.Provider>
  );
}

export const useCanhMeSaleClock = () => useContext(SaleClockContext);
export const useCanhMeSaleOffers = () => useContext(SaleOffersContext);

export function CanhMeCoupon({
  code,
  label,
  ended,
  className = "",
}: {
  code?: string;
  label: string;
  ended: boolean;
  className?: string;
}) {
  if (code) {
    return (
      <CouponCopyButton
        key={code}
        code={Array.from(code).join(" ")}
        label={label}
        className={`${flashStyles.copy} ${className}`}
      />
    );
  }
  return (
    <div className={`${flashStyles.locked} ${className}`}>
      <LockKeyhole size={14} aria-hidden="true" />
      {ended ? "Đã kết thúc" : "Đang cập nhật"}
    </div>
  );
}
