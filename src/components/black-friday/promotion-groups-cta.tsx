import { Users } from "lucide-react";
import { PromotionGroupLinks } from "@/components/shared/promotion-group-links";
import blackFridayStyles from "./black-friday.module.css";
import styles from "./promotion-groups-cta.module.css";

export function PromotionGroupsCta() {
  return (
    <section
      className={`container ${blackFridayStyles.promotionPalette} ${styles.card}`}
      aria-labelledby="promotion-groups-title"
    >
      <div className={styles.perspective} aria-hidden="true" />
      <div>
        <p className={`${blackFridayStyles.eyebrowBadge} ${styles.eyebrow}`}>
          <Users aria-hidden="true" focusable="false" />
          <span>CỘNG ĐỒNG INTERDATA</span>
        </p>
        <h2 id="promotion-groups-title">
          Tham Gia Nhóm Khuyến Mãi <span>Để Nhận Thông Tin Sớm Nhất!</span>
        </h2>
      </div>
      <PromotionGroupLinks />
    </section>
  );
}
