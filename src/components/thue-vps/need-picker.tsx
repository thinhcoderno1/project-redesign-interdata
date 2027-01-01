"use client";

import Image from "next/image";
import { vpsLines, vpsNeeds } from "@/data/thue-vps";
import { formatPrice, planTitle } from "@/lib/vps-plan-price";
import { RegisterLink } from "./register-link";
import { monthlyOffer, suggestedPlan, useSelection } from "./selection";
import styles from "./hero.module.css";
import shared from "./shared.module.css";

export function NeedPicker() {
  const { plans, choice, pickNeed, showNeedLine } = useSelection();
  // Every suggestion is in the HTML; only the chosen one is shown.
  const suggestions = vpsNeeds.map((need, index) => {
    const plan = suggestedPlan(need, plans);
    const lineName = vpsLines.find((line) => line.key === need.line)!.name;
    return {
      need,
      plan,
      lineName,
      name: `${lineName} ${need.ram} GB RAM`,
      offer: monthlyOffer(plan),
      hidden: index !== choice.need,
    };
  });
  return (
    <div className={styles.picker}>
      <h2 id="need-title">Bạn định chạy gì trên VPS?</h2>
      <div className={styles.needs} role="group" aria-labelledby="need-title">
        {vpsNeeds.map((item, index) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={index === choice.need}
            onClick={() => pickNeed(index)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {suggestions.map(({ need, name, offer, hidden }) => (
          <div key={need.label} hidden={hidden}>
            <div className={styles.suggestion}>
              <Image
                src={need.image}
                alt=""
                width={900}
                height={600}
                sizes="118px"
              />
              <div>
                <span className={styles.suggestionLabel}>Gợi ý cho bạn</span>
                <strong>{name}</strong>
                <span className={styles.suggestionSpec}>
                  {need.cpu} vCPU, {need.disk} GB NVMe
                </span>
              </div>
            </div>
            <p className={styles.price}>
              {offer ? (
                <>
                  <strong>{formatPrice(offer.perMonth)}</strong>
                  <span>/tháng</span>
                </>
              ) : (
                <span>Chưa tải được giá, vui lòng liên hệ tư vấn.</span>
              )}
            </p>
          </div>
        ))}
      </div>
      {suggestions.map(({ need, plan, lineName, name, offer, hidden }) => (
        <div key={need.label} hidden={hidden}>
          <RegisterLink
            href={offer?.href}
            soldOut={plan?.soldOut}
            label={`${name}, 1 tháng`}
            plan={plan ? `${lineName} ${planTitle(plan)}` : name}
            months={1}
            className={`${shared.accentButton} ${styles.register}`}
          >
            Đăng ký gói này
          </RegisterLink>
        </div>
      ))}
      <a href="#pricing" className={styles.others} onClick={showNeedLine}>
        Xem các gói {suggestions[choice.need].lineName} khác
      </a>
    </div>
  );
}
