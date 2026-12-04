import { BadgeCheck, Gift } from "lucide-react";
import styles from "./black-friday.module.css";

export function PlanGifts({ gifts }: { gifts: readonly string[] }) {
  return (
    <div className={styles.planGifts}>
      <p className={styles.giftTitle}>
        <Gift size={17} aria-hidden="true" />
        Quà Tặng Chu Kỳ 3 Năm
      </p>
      <ul
        className={styles.giftList}
        role="list"
        aria-label="Quà tặng chu kỳ 3 năm"
      >
        {gifts.map((gift) => (
          <li key={gift}>
            <BadgeCheck size={16} aria-hidden="true" />
            <span>{gift}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
