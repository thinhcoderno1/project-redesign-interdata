import { ArrowDown, ArrowUpRight, Gift, Percent } from "lucide-react";
import Image from "next/image";

import { withAssetPrefix } from "./assets";
import { CanhMeEyebrow } from "./eyebrow";
import styles from "./hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="canhme-title">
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
          <p className={styles.description}>
            So sánh cấu hình và giá theo chu kỳ để chọn gói phù hợp.
          </p>
        </div>

        <div className={styles.actions}>
          <a className={styles.primary} href="#hotdeals">
            Xem ưu đãi <ArrowDown size={17} aria-hidden="true" />
          </a>
          <a
            className={styles.secondary}
            href="https://www.facebook.com/interdata.com.vn"
          >
            Liên hệ tư vấn <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>

        <div className={styles.visual}>
          <Image
            className={styles.artwork}
            src={withAssetPrefix("/hero-cloud-server.webp")}
            alt=""
            width={1448}
            height={1086}
            sizes="(max-width: 540px) calc(100vw - 40px), (max-width: 739px) 500px, (max-width: 1344px) 54vw, 680px"
            fetchPriority="high"
          />
          <div className={styles.vouchers} aria-hidden="true">
            {["upperLeft", "right", "foreground", "lowerRight", "nearBase"].map(
              (position) => (
                <span
                  key={position}
                  className={`${styles.ticket} ${styles.voucher} ${styles[position]}`}
                >
                  <Percent />
                </span>
              ),
            )}
          </div>
          <div className={`${styles.ticket} ${styles.savings}`}>
            <span>TIẾT KIỆM</span>
            <strong>-80%</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
