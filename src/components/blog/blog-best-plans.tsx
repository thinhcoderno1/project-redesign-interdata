import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import {
  canhMeAmdGid,
  getDealProgramId,
  ORIGINAL_PRICE_BY_PID,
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
const amdPlansHref = amdDeal
  ? `${links.promotion}#${getDealProgramId(amdDeal)}`
  : links.promotion;
const cyberWeekGid = 87;
const cyberWeekStore =
  "https://support.interdata.vn/index.php?rp=/store/cyber-week-2026";
const billingCycle = "annually";

export function BlogBestPlansLoading() {
  return <div className={styles.loading} aria-hidden="true" />;
}

export async function BlogBestPlans() {
  await connection();
  const showAmd = process.env.BLOG_BEST_PLANS_CAMPAIGN === "amd-hyper-speed";
  const gid = showAmd ? canhMeAmdGid : cyberWeekGid;
  const title = showAmd
    ? "VPS AMD Hyper Speed - Xung Nhịp Cao 2.9GHz Base - Firewall 40Gbps"
    : "VPS Hiệu Năng Cao Cho Developer & Business";
  const bestPlansHref = showAmd ? amdPlansHref : cyberWeekStore;
  const [pricingByGid, amdReferencePlans] = await Promise.all([
    fetchAllGroupPricing([gid]),
    showAmd ? getAmdProducts().catch(() => []) : [],
  ]);
  const groupProducts = pricingByGid[gid] ?? [];
  const products = showAmd
    ? groupProducts
    : groupProducts.filter(
        ({ product_url }) =>
          typeof product_url === "string" &&
          product_url.startsWith(`${cyberWeekStore}/`),
      );
  if (!products.length) {
    const fallbackLabel = showAmd
      ? amdDeal
        ? "Xem ưu đãi VPS AMD Gen 2 Hyper Speed"
        : "Xem ưu đãi tại Canh Me"
      : "Xem ưu đãi Cyber Week 2026";
    return (
      <div className={styles.fallback}>
        <Link href={bestPlansHref}>
          {fallbackLabel}{" "}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const getAmdReferencePrices = showAmd
    ? createAmdReferencePriceLookup(amdReferencePlans)
    : undefined;

  return (
    <section aria-labelledby="blog-best-plans-title" className={styles.section}>
      <h2 id="blog-best-plans-title" className={styles.heading}>
        {title}
      </h2>
      <BlogPlanCarousel>
        {products.map((product) => {
          const price = formatVNDPrice(product.pricing.VND[billingCycle] ?? "");
          const amdReferencePrice =
            getAmdReferencePrices?.(product)[billingCycle];
          const originalPrice = showAmd
            ? amdReferencePrice && formatVnd(amdReferencePrice.amount)
            : ORIGINAL_PRICE_BY_PID[product.pid]?.[billingCycle];
          const originalPriceLabel = showAmd
            ? amdReferencePrice?.source === "estimate"
              ? "Giá gốc ước tính theo VPS AMD Gen 3 và chênh lệch tài nguyên"
              : "Giá gốc VPS AMD Gen 3"
            : "Giá gốc VPS Premium";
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
                  {price && originalPrice && (
                    <del
                      className={styles.referencePrice}
                      title={originalPriceLabel}
                    >
                      <span className="sr-only">{originalPriceLabel} </span>
                      {originalPrice} / {PERIOD_LABEL[billingCycle]}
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
