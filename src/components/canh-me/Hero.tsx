import { Gift, Percent } from "lucide-react";
import Image from "next/image";

import { FreeTrialLink } from "@/components/ui/free-trial-link";
import { contactDetails } from "@/data/contact";
import { withAssetPrefix } from "./assets";
import { CanhMeEyebrow } from "./eyebrow";
import styles from "./hero.module.css";

const trialMessage = "Tôi cần hỗ trợ đăng ký dùng thử!";
const trialHref = `${contactDetails.messenger}?text=${encodeURIComponent(trialMessage)}`;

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
        </div>

        <div className={styles.actions}>
          <FreeTrialLink href={trialHref} />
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
