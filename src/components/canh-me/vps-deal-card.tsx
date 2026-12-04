import Image from "next/image";
import {
  ArrowDownUp,
  ArrowRight,
  Check,
  ChevronDown,
  Cpu,
  Crown,
  Gift,
  Globe2,
  HardDrive,
  MemoryStick,
  Network,
  ShieldCheck,
} from "lucide-react";
import {
  blackFridayAmdBestPlans,
  blackFridayPlatinumBestPlans,
} from "@/data/black-friday";
import { PlanGifts } from "@/components/black-friday/plan-gifts";
import { PlatinumPlanSpecs } from "@/components/black-friday/platinum-plan-specs";
import type { BlackFridayProduct } from "@/lib/black-friday-pricing";
import cardStyles from "@/components/black-friday/black-friday.module.css";
import specStyles from "@/components/black-friday/platinum-plan-specs.module.css";
import { serverImage } from "./assets";
import type { DealProgram } from "./data";
import styles from "./vps-deal-card.module.css";

const cardImages = {
  amd: blackFridayAmdBestPlans.chip,
  platinum: blackFridayPlatinumBestPlans.chip,
  server: serverImage,
};

const specIcons = [
  [/vCPU|vCore|\bCPU\b/i, Cpu],
  [/RAM|\bDDR\d/i, MemoryStick],
  [/NVMe|SSD/i, HardDrive],
  [/IPv[46]/i, Globe2],
  [/Firewall|Anti\s*DDoS/i, ShieldCheck],
  [/Bandwidth|băng thông/i, ArrowDownUp],
  [/Network|Mbps|Gbps/i, Network],
  [/\btặng\b/i, Gift],
] as const;

export type VpsPlanStyle = NonNullable<DealProgram["vpsCard"]>;

export function VpsDealCard({
  variant,
  name,
  specs,
  campaignProduct,
  featuredLabel,
  price,
  originalPrice,
  originalPriceLabel,
  reserveReferencePrice,
  period,
  billingSummary,
  href,
  isExpanded,
  onToggle,
}: {
  variant: VpsPlanStyle;
  name: string;
  specs: string[];
  campaignProduct?: BlackFridayProduct;
  featuredLabel?: string;
  price: string;
  originalPrice?: string;
  originalPriceLabel?: string;
  reserveReferencePrice: boolean;
  period: string;
  billingSummary?: string;
  href: string;
  isExpanded: boolean;
  onToggle?: () => void;
}) {
  return (
    <article
      className={`cm-deal-card ${cardStyles.planCard} ${styles.card}${featuredLabel ? ` is-featured ${cardStyles.featured}` : ""}`}
    >
      {featuredLabel && (
        <span
          className={`cm-featured-label ${cardStyles.recommendationTag} ${styles.recommendation}`}
        >
          <Crown size={16} aria-hidden="true" />
          {featuredLabel}
        </span>
      )}
      <div className={`${cardStyles.planHeader} ${styles.header}`}>
        <h3 className={variant === "amd" ? undefined : styles.compactTitle}>
          {name}
        </h3>
        <span className={cardStyles.planChip}>
          <Image
            {...cardImages[variant]}
            alt=""
            sizes="(max-width: 360px) 74px, (max-width: 767px) 82px, (min-width: 1024px) and (max-width: 1100px) 70px, 88px"
          />
        </span>
      </div>
      {reserveReferencePrice && (
        <div className={cardStyles.originalPrice}>
          {originalPrice && price && (
            <del className="cm-original-price" title={originalPriceLabel}>
              {originalPriceLabel && (
                <span className="sr-only">{originalPriceLabel} </span>
              )}
              {originalPrice} {period}
            </del>
          )}
        </div>
      )}
      <div className={`cm-price ${cardStyles.price} ${styles.price}`}>
        <strong>{price || "Liên hệ"}</strong>
        {price && <span>{period}</span>}
      </div>
      {billingSummary && (
        <p className={`cm-price-summary ${styles.billingSummary}`}>
          {billingSummary}
        </p>
      )}
      {campaignProduct ? (
        <PlatinumPlanSpecs
          product={campaignProduct}
          cpuLabel="Intel Platinum Gen 2"
        />
      ) : (
        <ul className={specStyles.specs} aria-label="Cấu hình" role="list">
          {specs.map((spec, index) => {
            const Icon =
              specIcons.find(([pattern]) => pattern.test(spec))?.[1] ?? Check;
            return (
              <li key={`${index}:${spec}`}>
                <Icon size={16} aria-hidden="true" />
                <span>{spec}</span>
              </li>
            );
          })}
        </ul>
      )}
      {campaignProduct?.pricing.VND.triennially !== undefined &&
        campaignProduct.gifts.length > 0 && (
          <PlanGifts gifts={campaignProduct.gifts} />
        )}
      {onToggle && (
        <button
          className={`cm-deal-toggle ${styles.details}`}
          type="button"
          onClick={onToggle}
          aria-expanded={isExpanded}
        >
          {isExpanded ? "Thu gọn" : "Xem chi tiết"}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}
      <a
        className={`button ${cardStyles.blueButton}`}
        href={href || "https://www.facebook.com/interdata.com.vn"}
        target="_blank"
        rel="noopener noreferrer"
      >
        {price ? "Đăng ký ngay" : "Liên hệ tư vấn"}
        <ArrowRight size={17} aria-hidden="true" />
      </a>
    </article>
  );
}
