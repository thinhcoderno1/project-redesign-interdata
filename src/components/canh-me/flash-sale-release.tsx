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
  status: CanhMeSaleRelease["status"] | null;
}>({ offers: null, status: null });

export function CanhMeSaleProvider({
  children,
  initiallyEnded,
}: {
  children: ReactNode;
  initiallyEnded: boolean;
}) {
  const { release, remainingSeconds, boundaryReached } =
    useTimedSaleRelease<CanhMeSaleRelease>("/api/canh-me-flash-sale/");
  let status = release?.status ?? (initiallyEnded ? "ended" : null);
  if (release?.status === "live" && boundaryReached) {
    status = release.nextStartsAt ? "upcoming" : "ended";
  }
  const offers = status === "live" ? (release?.offers ?? null) : null;
  const saleOffers = useMemo(() => ({ offers, status }), [offers, status]);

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
  soldOut = false,
  className = "",
}: {
  code?: string;
  label: string;
  ended: boolean;
  soldOut?: boolean;
  className?: string;
}) {
  if (code && !soldOut) {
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
      {soldOut ? "Hết mã" : ended ? "Đã kết thúc" : "Đang cập nhật"}
    </div>
  );
}
