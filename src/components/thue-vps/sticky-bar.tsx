"use client";

import { vpsLines } from "@/data/thue-vps";
import { formatPrice, planOffer, planTitle } from "@/lib/vps-plan-price";
import { RegisterLink } from "./register-link";
import { useSelection } from "./selection";
import styles from "./sticky-bar.module.css";
import shared from "./shared.module.css";

/** Mobile only: the hero suggestion, then the popular plan of the table. */
export function StickyBar() {
  const { choice, need, suggested, popular } = useSelection();
  const lineKey = choice.followNeed ? need.line : choice.line;
  const line = vpsLines.find((item) => item.key === lineKey)!.name;
  const months = choice.followNeed ? 1 : choice.months;
  const plan = choice.followNeed ? suggested : popular;
  const offer = plan && planOffer(plan, months);
  const name = choice.followNeed
    ? `${line} ${need.ram} GB RAM`
    : `Gói phổ biến ${line}${choice.location === "hn" ? ", Hà Nội" : ""}`;
  const lineName = plan?.location === "hn" ? `${line}, Hà Nội` : line;
  return (
    <div
      className={styles.bar}
      role="region"
      aria-label="Đăng ký nhanh"
      data-sticky-register
    >
      <div>
        <span className={styles.name}>{name}</span>
        <strong>{offer ? formatPrice(offer.perMonth) : "Liên hệ"}</strong>
        {offer && <span className={styles.unit}>/tháng</span>}
      </div>
      <RegisterLink
        href={offer?.href}
        soldOut={plan?.soldOut}
        label={`${name}, ${months} tháng`}
        plan={plan ? `${lineName} ${planTitle(plan)}` : name}
        months={months}
        className={shared.accentButton}
      />
    </div>
  );
}
