"use client";

import { formatPrice, planOffer, planTitle } from "@/lib/vps-plan-price";
import { AmdRegisterLink } from "./amd-controls";
import { useAmdSelection } from "./amd-selection";
import shared from "@/components/thue-vps/shared.module.css";
import styles from "@/components/thue-vps/sticky-bar.module.css";

/** Mobile only: the chosen package and cycle. */
export function AmdStickyBar() {
  const { selected, months } = useAmdSelection();
  if (!selected) return null;
  const offer = planOffer(selected, months);
  return (
    <div
      className={styles.bar}
      role="region"
      aria-label="Đăng ký nhanh"
      data-sticky-register
    >
      <div>
        <span className={styles.name}>{planTitle(selected)}</span>
        <strong>{offer ? formatPrice(offer.perMonth) : "Liên hệ"}</strong>
        {offer && <span className={styles.unit}>/tháng</span>}
      </div>
      <AmdRegisterLink
        plan={selected}
        source="sticky_bar"
        className={shared.accentButton}
      />
    </div>
  );
}
