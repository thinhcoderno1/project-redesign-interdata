import { Icon } from "./icon";
import styles from "./free-trial-link.module.css";

export function FreeTrialLink({ href }: { href: string }) {
  return (
    <a href={href} className={styles.link}>
      Dùng thử miễn phí
      <span className={styles.icon}>
        <Icon name="external" />
      </span>
    </a>
  );
}
