"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackPromo } from "@/lib/promo-tracking";

export function PromotionOfferLink({
  href,
  name,
  children,
}: {
  href: string;
  name: string;
  children: ReactNode;
}) {
  const track = () =>
    trackPromo({ event: "promo_offer_click", promo_offer: name });
  return (
    <Link
      href={href}
      onFocus={({ currentTarget }) => {
        // Browsers leave a partly visible card in the mobile list cut off.
        if (currentTarget.matches(":focus-visible"))
          currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
      }}
      onClick={track}
      onAuxClick={(event) => {
        if (event.button === 1) track();
      }}
    >
      {children}
    </Link>
  );
}
