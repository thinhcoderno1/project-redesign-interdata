import { ArrowRight, Cloud, Gift, Server } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { CouponCopyButton } from "./coupon-copy-button";
import { EyebrowBadge } from "./eyebrow-badge";
import styles from "./buy-two-get-one.module.css";

const offers = [
  {
    id: "vps",
    service: "VPS",
    purchaseLabel: "02 VPS",
    giftLabel: "01 VPS",
    icon: Server,
  },
  {
    id: "cloud",
    service: "CLOUD SERVER",
    purchaseLabel: "02 CLOUD SERVER",
    giftLabel: "01 CLOUD SERVER",
    icon: Cloud,
  },
] as const;

export function BuyTwoGetOne({
  eyebrow,
  heading = (
    <>
      Mua 2 <span>tặng 1</span>
    </>
  ),
  description = "Áp dụng cho mọi gói VPS và CLOUD SERVER.",
  minimumPurchaseYears = 2,
  discountLabel,
  giftRenewalNote,
  registration,
  className,
}: {
  eyebrow?: ReactNode;
  heading?: ReactNode;
  description?: ReactNode;
  minimumPurchaseYears?: number;
  discountLabel?: string;
  giftRenewalNote?: string;
  registration?: Record<
    (typeof offers)[number]["id"],
    { href: string; code: string }
  >;
  className?: string;
}) {
  return (
    <div className={className ? `${styles.root} ${className}` : styles.root}>
      <section
        id="mua-2-tang-1"
        className={styles.section}
        aria-labelledby="buy-two-get-one-title"
      >
        <div className={styles.layout}>
          <div className={styles.intro}>
            {eyebrow ? (
              <div className={styles.eyebrow}>{eyebrow}</div>
            ) : (
              <EyebrowBadge icon={Gift} className={styles.eyebrow}>
                ƯU ĐÃI GẤP BỘI
              </EyebrowBadge>
            )}
            <h2 id="buy-two-get-one-title">{heading}</h2>
            <p className={styles.description}>{description}</p>
          </div>

          <div className={styles.offers}>
            {offers.map(
              ({ id, service, purchaseLabel, giftLabel, icon: Icon }) => {
                const order = registration?.[id];

                return (
                  <article
                    key={id}
                    className={`${styles.offer}${id === "cloud" ? ` ${styles.offerCloud}` : ""}`}
                    aria-labelledby={`buy-two-get-one-${id}`}
                  >
                    <header className={styles.offerHeader}>
                      <h3 id={`buy-two-get-one-${id}`}>
                        <span className={styles.serviceIcon}>
                          <Icon aria-hidden="true" />
                        </span>
                        {service}
                      </h3>
                    </header>
                    <div className={styles.equation}>
                      <p className={styles.term}>
                        <span className={styles.label}>Đăng ký</span>{" "}
                        <span
                          className={
                            discountLabel
                              ? styles.discountedPurchase
                              : undefined
                          }
                        >
                          <strong className={styles.amount}>
                            {purchaseLabel}
                          </strong>
                          {discountLabel && (
                            <span className={styles.discount}>
                              {discountLabel}
                            </span>
                          )}
                        </span>
                        <span className={styles.cycle}>
                          Chu kỳ <strong>từ {minimumPurchaseYears} năm</strong>{" "}
                          / dịch vụ
                        </span>
                      </p>
                      <span className={styles.plus} aria-hidden="true">
                        <ArrowRight />
                      </span>
                      <p className={`${styles.term} ${styles.reward}`}>
                        <span className={styles.label}>Tặng thêm</span>{" "}
                        <strong className={styles.amount}>{giftLabel}</strong>
                        <span className={styles.cycle}>
                          Chu kỳ <strong>1 năm</strong>
                        </span>
                        {giftRenewalNote && (
                          <span className={styles.giftRenewalNote}>
                            {giftRenewalNote}
                          </span>
                        )}
                      </p>
                    </div>
                    {order && (
                      <div className={styles.offerActions}>
                        <CouponCopyButton
                          code={order.code}
                          label={service}
                          className={styles.copyCoupon}
                        />
                        <Link
                          href={order.href}
                          className={`button primary ${styles.plansLink}`}
                        >
                          <span>XEM PLANS {service}</span>
                          <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </article>
                );
              },
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
