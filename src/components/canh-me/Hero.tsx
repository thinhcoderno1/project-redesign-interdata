import { Gift } from "lucide-react";
import Image from "next/image";

import { FreeTrialLink } from "@/components/ui/free-trial-link";
import { christmasNavigationVisible } from "@/data/promotions";
import { withAssetPrefix } from "./assets";
import { CanhMeEyebrow } from "./eyebrow";
import { FlyingVouchers } from "./flying-vouchers";
import { CanhMeHeroSnow } from "./hero-snow";
import styles from "./hero.module.css";

export default function Hero() {
  return (
    <section
      id="canh-me-hero"
      className={styles.hero}
      aria-labelledby="canhme-title"
    >
      {christmasNavigationVisible && <CanhMeHeroSnow />}
      <div className={`container ${styles.inner}`}>
        <div className={styles.intro}>
          <CanhMeEyebrow icon={Gift} className={styles.eyebrow}>
            ƯU ĐÃI ĐẶC BIỆT
          </CanhMeEyebrow>
          <h1 id="canhme-title">
            Canh Me
            <span className={styles.subtitle}>
              Ưu đãi VPS &amp; Cloud Server
            </span>
          </h1>
        </div>

        <div className={styles.actions}>
          <FreeTrialLink />
        </div>

        <div className={styles.visual}>
          <Image
            className={styles.artwork}
            src={withAssetPrefix("/hero-cloud-server.webp")}
            alt=""
            width={1448}
            height={1086}
            sizes="(max-width: 540px) calc(100vw - 40px), (max-width: 739px) 500px, (max-width: 1344px) 54vw, 680px"
            loading="eager"
            fetchPriority="high"
          />
          <FlyingVouchers
            positions={[
              styles.upperLeft,
              styles.right,
              styles.foreground,
              styles.lowerRight,
              styles.nearBase,
            ]}
          />
          <div className={`${styles.ticket} ${styles.savings}`}>
            <span>TIẾT KIỆM</span>
            <strong>-80%</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
