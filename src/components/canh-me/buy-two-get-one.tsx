"use client";

import { ArrowRight, Gift, MessageCircle, Plus } from "lucide-react";
import Link from "next/link";
import { Fragment, useState } from "react";
import { CanhMeEyebrow } from "./eyebrow";
import styles from "./buy-two-get-one.module.css";

const services = {
  vps: { name: "VPS" },
  cloud: { name: "CLOUD SERVER" },
} as const;

type ServiceId = keyof typeof services;

function ServerIcon() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true" focusable="false">
      <rect x="12" y="12" width="48" height="13" rx="4" fill="#fff" />
      <rect x="12" y="29.5" width="48" height="13" rx="4" fill="#fff" />
      <rect x="12" y="47" width="48" height="13" rx="4" fill="#fff" />
      <circle cx="19" cy="18.5" r="2.3" fill="#df2342" />
      <circle cx="26" cy="18.5" r="2.3" fill="#ff9b32" />
      <circle cx="19" cy="36" r="2.3" fill="#df2342" />
      <circle cx="26" cy="36" r="2.3" fill="#ff9b32" />
      <circle cx="19" cy="53.5" r="2.3" fill="#df2342" />
      <circle cx="26" cy="53.5" r="2.3" fill="#ff9b32" />
      <path
        d="M40 18.5h14M40 36h14M40 53.5h14"
        stroke="#9dbcf5"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloudIcon() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true" focusable="false">
      <path
        d="M22 53a13 13 0 0 1-1.5-25.9A17 17 0 0 1 53 30.2 11.6 11.6 0 0 1 51.5 53z"
        fill="#fff"
      />
      <path
        d="M27 40h18M27 46h11"
        stroke="#9dbcf5"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="46" cy="46" r="2.3" fill="#ff9b32" />
      <circle cx="52" cy="46" r="2.3" fill="#df2342" />
    </svg>
  );
}

export function CanhMeBuyTwoGetOne({
  discount,
  contactHref,
  planHrefs,
  className,
}: {
  discount: string;
  contactHref: string;
  planHrefs: Record<ServiceId, string>;
  className?: string;
}) {
  const [active, setActive] = useState<ServiceId>("vps");
  const { name } = services[active];
  const ServiceIcon = active === "vps" ? ServerIcon : CloudIcon;

  return (
    <div className={className ? `${styles.root} ${className}` : styles.root}>
      <section
        id="mua-2-tang-1"
        className={styles.section}
        aria-labelledby="canhme-buy-two-title"
      >
        <div className={styles.panel}>
          <div className={styles.intro}>
            <CanhMeEyebrow icon={Gift} className={styles.eyebrow}>
              ƯU ĐÃI GẤP BỘI
            </CanhMeEyebrow>
            <h2 id="canhme-buy-two-title" className={styles.title}>
              MUA 2 TẶNG 1
              <br />
              <span>GIẢM THÊM {discount} ĐỊNH KỲ</span>
            </h2>
            <p className={styles.description}>THÊM TÀI NGUYÊN - GIẢM CHI PHÍ</p>

            <div
              role="group"
              aria-label="Chọn dịch vụ"
              className={styles.switcher}
            >
              {(Object.keys(services) as ServiceId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active === id}
                  aria-controls="canhme-buy-two-cards"
                  className={styles.switchButton}
                  onClick={() => setActive(id)}
                >
                  {services[id].name}
                </button>
              ))}
            </div>

            <div className={styles.actions}>
              <Link
                href={planHrefs[active]}
                className={`${styles.action} ${styles.plansLink}`}
              >
                <span>XEM PLANS {name}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a
                href={contactHref}
                className={`${styles.action} ${styles.contactLink}`}
              >
                <MessageCircle size={18} aria-hidden="true" />
                CHAT VỚI TƯ VẤN VIÊN
              </a>
            </div>
          </div>

          <div
            id="canhme-buy-two-cards"
            className={styles.cards}
          >
            {[0, 1].map((index) => (
              <Fragment key={index}>
                <article className={styles.card}>
                  <span className={styles.serviceIcon}>
                    <ServiceIcon />
                  </span>
                  <span className={styles.cardLabel}>Đăng ký</span>
                  <strong className={styles.count}>01</strong>
                  <strong className={styles.service}>{name}</strong>
                  <span className={styles.discount}>-{discount} ĐỊNH KỲ</span>
                  <span className={styles.cycle}>
                    Chu kỳ <strong>từ 1 năm</strong>
                  </span>
                </article>
                <span className={styles.plus} aria-hidden="true">
                  <Plus size={16} strokeWidth={3.5} />
                </span>
              </Fragment>
            ))}
            <article className={`${styles.card} ${styles.gift}`}>
              <span className={styles.serviceIcon}>
                <ServiceIcon />
              </span>
              <span className={styles.cardLabel}>
                <Gift size={17} aria-hidden="true" />
                Tặng thêm
              </span>
              <strong className={styles.count}>01</strong>
              <strong className={styles.service}>{name}</strong>
              <span className={styles.giftCycle}>
                Chu kỳ <strong>1 năm</strong>
              </span>
              <span className={styles.giftNote}>
                Gia hạn giảm
                <br />
                {discount} định kỳ
              </span>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
