import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  canhMeAmdGid,
  getDealProgramId,
  visibleDeals,
} from "@/components/canh-me/data";
import { CanhMePlanSpecs } from "@/components/canh-me/plan-specs";
import { links } from "@/data/content";
import { formatVnd } from "@/data/vps-pricing";
import { createAmdReferencePriceLookup } from "@/lib/black-friday-pricing";
import {
  formatVNDPrice,
  getProductOrderUrl,
  parseDescriptionSpecs,
  PERIOD_LABEL,
} from "@/lib/canh-me-pricing";
import { fetchAllGroupPricing } from "@/lib/canh-me-pricing-feed";
import { getAmdProducts } from "@/lib/vps-amd-pricing";
import { BlogPlanCarousel } from "./blog-plan-carousel";
import styles from "./blog-best-plans.module.css";

const amdDeal = visibleDeals.find(({ gid }) => gid === canhMeAmdGid);
const bestPlansHref = amdDeal
  ? `${links.promotion}#${getDealProgramId(amdDeal)}`
  : links.promotion;
const billingCycle = "annually";

export function BlogBestPlansLoading() {
  return <div className={styles.loading} aria-hidden="true" />;
}

export async function BlogBestPlans() {
  const [pricingByGid, amdReferencePlans] = await Promise.all([
    fetchAllGroupPricing([canhMeAmdGid]),
    getAmdProducts().catch(() => []),
  ]);
  const products = pricingByGid[canhMeAmdGid] ?? [];
  if (!products.length)
    return (
      <div className={styles.fallback}>
        <Link href={bestPlansHref}>
          {amdDeal
            ? "Xem ưu đãi VPS AMD Gen 2 Hyper Speed"
            : "Xem ưu đãi tại Canh Me"}{" "}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    );

  const getAmdReferencePrices =
    createAmdReferencePriceLookup(amdReferencePlans);

  return (
    <section aria-labelledby="blog-best-plans-title" className={styles.section}>
      <h2 id="blog-best-plans-title" className={styles.heading}>
        VPS AMD Hyper Speed - Xung Nhịp Cao 2.9GHz Base - Firewall 40Gbps
      </h2>
      <BlogPlanCarousel>
        {products.map((product) => {
          const price = formatVNDPrice(product.pricing.VND[billingCycle] ?? "");
          const referencePrice = getAmdReferencePrices(product)[billingCycle];
          const referenceLabel =
            referencePrice?.source === "estimate"
              ? "Giá gốc ước tính theo VPS AMD Gen 3 và chênh lệch tài nguyên"
              : "Giá gốc VPS AMD Gen 3";
          return (
            <li
              key={product.pid}
              className={styles.card}
              data-plan-id={product.pid}
            >
              <h3>{product.name}</h3>
              <CanhMePlanSpecs
                specs={parseDescriptionSpecs(product.description)}
                className={styles.specs}
              />
              <div className={styles.footer}>
                <p className={styles.price}>
                  {price && referencePrice && (
                    <del
                      className={styles.referencePrice}
                      title={referenceLabel}
                    >
                      <span className="sr-only">{referenceLabel} </span>
                      {formatVnd(referencePrice.amount)} /{" "}
                      {PERIOD_LABEL[billingCycle]}
                    </del>
                  )}
                  <strong>{price || "Liên hệ"}</strong>
                  {price && <span>/ {PERIOD_LABEL[billingCycle]}</span>}
                </p>
                <a
                  className={styles.link}
                  href={
                    price
                      ? getProductOrderUrl(product, billingCycle, true)
                      : bestPlansHref
                  }
                  aria-label={
                    price
                      ? `Đăng ký gói ${product.name}`
                      : `Xem chi tiết gói ${product.name}`
                  }
                >
                  {price ? "Đăng ký" : "Chi tiết"}{" "}
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
              </div>
            </li>
          );
        })}
      </BlogPlanCarousel>
    </section>
  );
}
