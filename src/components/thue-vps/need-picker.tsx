"use client";

import Image from "next/image";
import { vpsLines, vpsNeeds } from "@/data/thue-vps";
import { formatPrice, planTitle } from "@/lib/vps-plan-price";
import { RegisterLink } from "./register-link";
import { monthlyOffer, useSelection } from "./selection";
import styles from "./hero.module.css";
import shared from "./shared.module.css";

export function NeedPicker() {
  const { choice, need, suggested, pickNeed, showNeedLine } = useSelection();
  const lineName = vpsLines.find((line) => line.key === need.line)!.name;
  const name = `${lineName} ${need.ram} GB RAM`;
  const offer = monthlyOffer(suggested);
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
      <RegisterLink
        href={offer?.href}
        soldOut={suggested?.soldOut}
        label={`${name}, 1 tháng`}
        plan={suggested ? `${lineName} ${planTitle(suggested)}` : name}
        months={1}
        className={`${shared.accentButton} ${styles.register}`}
      >
        Đăng ký gói này
      </RegisterLink>
      <a href="#pricing" className={styles.others} onClick={showNeedLine}>
        Xem các gói {lineName} khác
      </a>
    </div>
  );
}
