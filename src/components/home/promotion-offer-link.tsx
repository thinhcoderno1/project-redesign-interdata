"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackPromo } from "@/lib/promo-tracking";

export function PromotionOfferLink({
  href,
  name,
  className,
  children,
}: {
  href: string;
  name: string;
  className?: string;
  children: ReactNode;
}) {
  const track = () =>
    trackPromo({ event: "promo_offer_click", promo_offer: name });
  return (
    <Link
      href={href}
      className={className}
      onClick={track}
      onAuxClick={(event) => {
        if (event.button === 1) track();
      }}
    >
      {children}
    </Link>
  );
}
