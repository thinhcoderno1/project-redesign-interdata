import { Percent } from "lucide-react";
import styles from "./hero.module.css";
import { VisibleDecoration } from "./visible-decoration";

export function FlyingVouchers({
  positions,
  className = "",
}: {
  positions: readonly string[];
  className?: string;
}) {
  return (
    <VisibleDecoration className={`${styles.vouchers} ${className}`}>
      {positions.map((position) => (
        <span
          key={position}
          className={`${styles.ticket} ${styles.voucher} ${position}`}
        >
          <Percent focusable="false" />
        </span>
      ))}
    </VisibleDecoration>
  );
}
