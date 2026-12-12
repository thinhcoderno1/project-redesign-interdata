import { Percent } from "lucide-react";
import styles from "./hero.module.css";

export function FlyingVouchers({
  positions,
  className = "",
}: {
  positions: readonly string[];
  className?: string;
}) {
  return (
    <div className={`${styles.vouchers} ${className}`} aria-hidden="true">
      {positions.map((position) => (
        <span
          key={position}
          className={`${styles.ticket} ${styles.voucher} ${position}`}
        >
          <Percent focusable="false" />
        </span>
      ))}
    </div>
  );
}
