"use client";

import {
  ArrowRight,
  Cloud,
  Gift,
  Info,
  LockKeyhole,
  Server,
  Zap,
} from "lucide-react";
import { blackFridayFlashSaleConditions } from "@/data/black-friday";
import {
  blackFridayFlashSaleFreeOffers,
  blackFridayFlashSaleGroups,
} from "@/data/black-friday-flash-sale";
import { cyberMondayName } from "@/data/promotions";
import styles from "./flash-sale-offers.module.css";

const groupIcons = { vps: Server, cloud: Cloud };

function OfferAction({
  label,
  checkoutHref,
}: {
  label: string;
  checkoutHref: string;
}) {
  return (
    <>
      <div className={styles.locked}>
        <LockKeyhole size={14} aria-hidden="true" /> Đang cập nhật
      </div>
      <a
        className={styles.register}
        href={checkoutHref}
        rel="nofollow"
        aria-label={`Đăng ký ngay ${label}`}
      >
        Đăng ký ngay <ArrowRight size={16} aria-hidden="true" />
      </a>
    </>
  );
}

export function FlashSaleOffers() {
  return (
    <section
      id="flash-sale"
      className={styles.section}
      aria-labelledby="flash-sale-title"
    >
      <div className="container">
        <header className={styles.hero}>
          <svg
            className={styles.heroBolt}
            viewBox="0 0 244 276"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M140 10 29 153h75l-26 113 137-153h-81l34-103z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>

          <div className={styles.intro}>
            <p className={styles.eyebrow}>
              <Zap size={15} aria-hidden="true" /> {cyberMondayName}
            </p>
            <h2 id="flash-sale-title">
              Flash <span>Sale</span>
            </h2>
            <p className={styles.scheduleNote}>
              Lịch mở bán đang được cập nhật.
            </p>
          </div>
        </header>

        <section className={styles.group} aria-labelledby="flash-gifts-title">
          <div className={styles.groupHeading}>
            <span className={styles.groupIcon}>
              <Gift size={18} aria-hidden="true" />
            </span>
            <h3 id="flash-gifts-title">Quà tặng đặc biệt</h3>
          </div>
          {blackFridayFlashSaleFreeOffers.map((offer) => {
            const headingId = `flash-${offer.id}-title`;
            return (
              <article
                className={styles.free}
                data-offer={offer.id}
                aria-labelledby={headingId}
                key={offer.id}
              >
                <div className={styles.freeInfo}>
                  <span className={styles.freeIcon}>
                    <Gift size={29} aria-hidden="true" />
                  </span>
                  <div>
                    <h4 id={headingId}>Tặng miễn phí {offer.plan}</h4>
                    {"specs" in offer && <p>{offer.specs}</p>}
                    {"subtitle" in offer && <p>{offer.subtitle}</p>}
                  </div>
                </div>
                <div className={styles.freePrice}>
                  0<span>đ</span>
                </div>
                <div className={styles.freeEnd}>
                  <OfferAction
                    label={`${offer.plan} miễn phí`}
                    checkoutHref={offer.checkoutHref}
                  />
                </div>
              </article>
            );
          })}
        </section>

        {blackFridayFlashSaleGroups.map(
          ({ id, title, checkoutHref, offers }) => {
            const Icon = groupIcons[id];
            const headingId = `flash-${id}-title`;
            return (
              <section
                className={styles.group}
                key={id}
                aria-labelledby={headingId}
              >
                <div className={styles.groupHeading}>
                  <span className={styles.groupIcon}>
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <h3 id={headingId}>{title}</h3>
                </div>
                <div className={styles.grid}>
                  {offers.map(({ id: offerId, plan, specs, discount }) => (
                    <article
                      className={styles.ticket}
                      data-service={id}
                      data-offer={offerId}
                      key={offerId}
                    >
                      <div className={styles.ticketBody}>
                        <div className={styles.discount}>
                          Giảm <strong>{discount}%</strong>
                        </div>
                        <h4>
                          {plan} <span className={styles.specs}>{specs}</span>
                        </h4>
                      </div>
                      <div className={styles.ticketEnd}>
                        <OfferAction
                          label={`${plan} ${specs} giảm ${discount}%`}
                          checkoutHref={checkoutHref}
                        />
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          },
        )}

        <details className={styles.flashTerms}>
          <summary>
            <Info size={18} aria-hidden="true" /> Điều kiện áp dụng
          </summary>
          <ul>
            {blackFridayFlashSaleConditions.map((condition) => (
              <li key={condition}>{condition}</li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
