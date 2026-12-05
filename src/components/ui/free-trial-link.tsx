import { links } from "@/data/content";
import { Icon } from "./icon";
import styles from "./free-trial-link.module.css";

export function FreeTrialLink() {
  return (
    <a href={links.trial} className={styles.link}>
      Dùng thử miễn phí
      <span className={styles.icon}>
        <Icon name="external" />
      </span>
    </a>
  );
}
