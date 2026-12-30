"use client";

import { Check } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { PricedPromotionPlan } from "@/lib/home-promotion-pricing";
import { trackPromo } from "@/lib/promo-tracking";
import { PromotionOfferLink } from "./promotion-offer-link";
import styles from "./promotion-banner.module.css";

function trackPlan(
  event: "promo_select_plan" | "promo_plan_click",
  { name, ram, offer }: PricedPromotionPlan,
) {
  trackPromo({
    event,
    promo_plan: name,
    promo_ram: ram,
    promo_price: offer?.amount ?? null,
  });
}

function PlanSummary({ plan }: { plan: PricedPromotionPlan | undefined }) {
  if (!plan)
    return (
      <>
        <strong className={styles.cardTitle}>VPS Platinum tạm hết</strong>
        <span className={styles.spec}>Canh Me vẫn còn các ưu đãi khác.</span>
      </>
    );
  const { offer } = plan;
  if (!offer)
    return (
      <>
        <strong className={styles.cardTitle}>VPS Platinum {plan.ram} GB</strong>
        <span className={styles.spec}>
          {plan.vcore} vCore, {plan.nvme} GB NVMe
        </span>
      </>
    );
  return (
    <>
      {offer.originalPrice && (
        <span className={styles.compare}>
          <del>
            <span className="sr-only">Giá niêm yết </span>
            {offer.originalPrice}
          </del>
          <span className={styles.saving}>Rẻ hơn {offer.saving}</span>
        </span>
      )}
      <span className={styles.price}>
        <strong className={styles.amount}>{offer.price}</strong>
        <span className={styles.period}>/năm</span>
      </span>
      <span className={styles.spec}>
        {plan.nvme} GB NVMe,{" "}
        <span className={styles.monthly}>khoảng {offer.monthly}/tháng</span>
      </span>
    </>
  );
}

export function PromotionPlanPicker({
  plans,
  offersHref,
  children,
}: {
  plans: PricedPromotionPlan[];
  offersHref: string;
  children: ReactNode;
}) {
  const [selectedPid, setSelectedPid] = useState<number | null>(null);
  const inStock = plans.filter((plan) => plan.available);
  // The choice can sell out when the page refreshes its prices.
  const selected =
    inStock.find((plan) => plan.pid === selectedPid) ?? inStock[0];
  const fallbackLabel = selected ? "Xem giá tại Canh Me" : "Xem ưu đãi khác";

  function selectPlan(plan: PricedPromotionPlan) {
    if (plan === selected) return;
    setSelectedPid(plan.pid);
    trackPlan("promo_select_plan", plan);
  }

  return (
    <>
      <div className={styles.picker}>
        {children}
        <div
          className={styles.options}
          role="group"
          aria-label="Chọn dung lượng RAM"
        >
          {plans.map((plan) => (
            <button
              key={plan.pid}
              type="button"
              className={styles.option}
              aria-pressed={plan === selected}
              disabled={!plan.available}
              onClick={() => selectPlan(plan)}
            >
              <span className={styles.ram}>{plan.ram} GB</span>
              <span className={styles.cpu}>
                {plan.available ? `${plan.vcore} vCore` : "Tạm hết"}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.card}>
        <div className={styles.summary} aria-live="polite">
          <PlanSummary plan={selected} />
        </div>
        <div>
          {selected?.offer ? (
            <a
              className={styles.cta}
              href={selected.offer.orderUrl}
              onClick={() => trackPlan("promo_plan_click", selected)}
              onAuxClick={(event) => {
                if (event.button === 1) trackPlan("promo_plan_click", selected);
              }}
            >
              Đăng ký gói {selected.ram} GB
            </a>
          ) : (
            <PromotionOfferLink
              className={styles.cta}
              href={offersHref}
              name={fallbackLabel}
            >
              {fallbackLabel}
            </PromotionOfferLink>
          )}
          <p className={styles.renewal} hidden={!selected}>
            <Check size={16} strokeWidth={2.6} aria-hidden="true" />
            Gia hạn không đổi giá
          </p>
        </div>
      </div>
    </>
  );
}
