import { FreeTrialLink } from "@/components/ui/free-trial-link";
import { links } from "@/data/content";
import {
  Cloud,
  Garland,
  GiftPattern,
  HangingOrnaments,
  ServerTree,
  Shield,
  Snow,
  Snowflakes,
} from "./christmas-hero-art";
import { Circuit } from "./christmas-hero-circuit";
import { NetworkMesh } from "./christmas-hero-network";
import styles from "./christmas-hero.module.css";

const status = [
  ["uplink", "240Gbps+"],
  ["firewall", "L3-L4-L7-WAF"],
  ["network", "Viettel · FPT (HA)"],
  ["support", "24/7 · cả đêm Noel 🎄"],
] as const;

export function ChristmasHero() {
  return (
    <section
      className={styles.mosaic}
      aria-labelledby="hero-title"
      data-home-hero
      data-christmas-hero
    >
      <div className={`${styles.tile} ${styles.copyTile} ${styles.dotGrid}`}>
        <NetworkMesh />
        <div className={styles.copy}>
          <p className={styles.greeting}>
            <span aria-hidden="true">🎄</span> InterData chúc bạn Giáng Sinh an
            lành
          </p>
          <h1 id="hero-title">
            Hạ tầng vững vàng,
            <br />
            <span>mùa lễ an tâm.</span>
          </h1>
          <p className={styles.description}>
            An tâm đón Noel cùng hệ thống Cloud, máy chủ và hạ tầng được bảo vệ
            bởi Firewall đa lớp, đội ngũ kỹ thuật hỗ trợ 24/7.
          </p>
          <div className={styles.actions}>
            <FreeTrialLink />
          </div>
        </div>
      </div>

      <div
        className={`${styles.tile} ${styles.tree} ${styles.dotGrid}`}
        aria-hidden="true"
      >
        <Circuit color="#5fb6ff" portrait />
        <Snow />
        <ServerTree />
      </div>
      <div className={`${styles.tile} ${styles.cloud}`} aria-hidden="true">
        <Circuit color="#ffe08a" />
        <Snow />
        <Cloud />
      </div>
      <div className={`${styles.tile} ${styles.ornaments}`} aria-hidden="true">
        <Snow />
        <HangingOrnaments />
      </div>
      <div className={`${styles.tile} ${styles.shield}`} aria-hidden="true">
        <Shield />
      </div>
      <div className={`${styles.tile} ${styles.status}`}>
        <Garland />
        <div className={styles.terminal}>
          <div className={styles.terminalLights} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className={styles.terminalCommand} aria-hidden="true">
            <span>$</span> interdata status --holiday
          </div>
          <ul aria-label="Thông số hạ tầng InterData">
            {status.map(([label, value]) => (
              <li className={styles.terminalRow} key={label}>
                <span aria-hidden="true" className={styles.check}>
                  ✓
                </span>
                <span className={styles.terminalLabel}>{label}</span>{" "}
                <span>{value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div
        className={`${styles.tile} ${styles.flakes} ${styles.dotGrid}`}
        aria-hidden="true"
      >
        <Circuit color="#9fe8ff" portrait />
        <Snow />
        <Snowflakes />
      </div>
      <a
        className={`${styles.tile} ${styles.gifts}`}
        href={links.promotion}
        aria-label="Xem ưu đãi Tiết kiệm mùa Noel – InterData"
      >
        <Circuit color="#2f6bff" />
        <GiftPattern />
      </a>
      <div className={`${styles.tile} ${styles.ribbon}`} aria-hidden="true">
        <div className={styles.tag}>
          Merry Christmas
          <small>từ đội ngũ InterData</small>
        </div>
      </div>
    </section>
  );
}
