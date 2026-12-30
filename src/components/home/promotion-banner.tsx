import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { links } from "@/data/content";
import { homePromotionOffers } from "@/data/home-promotion";
import {
  getPromotionPlans,
  settleWithin,
  unpricedPromotionPlans,
  type PricedPromotionPlan,
} from "@/lib/home-promotion-pricing";
import { PromotionOfferLink } from "./promotion-offer-link";
import { PromotionPlanPicker } from "./promotion-plan-picker";
import styles from "./promotion-banner.module.css";

/** Long enough to read cached prices, too short to hold back the page. */
const cachedPriceWait = 100;

function PlanPicker({ plans }: { plans: PricedPromotionPlan[] }) {
  return (
    <PromotionPlanPicker plans={plans} offersHref={links.promotion}>
      <div className={styles.heading}>
        <h2 className={styles.title}>Bạn cần VPS bao nhiêu RAM?</h2>
        <p className={styles.description}>
          VPS Platinum chạy Intel Xeon, ổ&nbsp;NVMe, không giới hạn băng thông.
        </p>
      </div>
    </PromotionPlanPicker>
  );
}

async function StreamedPlanPicker({
  plans,
}: {
  plans: Promise<PricedPromotionPlan[]>;
}) {
  return <PlanPicker plans={await plans} />;
}

/**
 * Cached prices go straight into the first HTML. Otherwise the page is sent
 * without them and the prices are streamed in when they arrive.
 */
async function PlanPickerWithPrices() {
  const pending = getPromotionPlans();
  const plans = await settleWithin(pending, cachedPriceWait);
  if (plans) return <PlanPicker plans={plans} />;
  return (
    <Suspense fallback={<PlanPicker plans={unpricedPromotionPlans} />}>
      <StreamedPlanPicker plans={pending} />
    </Suspense>
  );
}

const lowerFirst = (text: string) => text[0].toLowerCase() + text.slice(1);

export function PromotionBanner() {
  return (
    <section
      id="uu-dai"
      className={`${styles.banner} container`}
      aria-label="Chương trình ưu đãi"
    >
      <div className={styles.frame}>
        <div className={styles.main}>
          <Image
            className={styles.art}
            src="/images/services-3d/vps-platinum.webp"
            alt=""
            width={900}
            height={600}
            sizes="391px"
          />
          <PlanPickerWithPrices />
        </div>
        <div className={styles.offers}>
          {homePromotionOffers.map(({ name, detail, href }) => (
            <PromotionOfferLink key={name} href={href} name={name}>
              <strong>{name}</strong>
              <span className={styles.inlineDetail}>
                , {lowerFirst(detail)}
              </span>
              <span className={styles.stackedDetail}>{detail}</span>
            </PromotionOfferLink>
          ))}
          <Link className={styles.allOffers} href={links.promotion}>
            Xem tất cả ưu đãi
          </Link>
        </div>
      </div>
    </section>
  );
}
