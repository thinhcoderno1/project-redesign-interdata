import { Gift, MessageCircle } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { contactDetails } from "@/data/contact";
import { links } from "@/data/content";
import theme from "./canh-me-theme.module.css";
import {
  yearEndOfferEndsAt,
  yearEndOfferId,
  yearEndRenewalId,
  yearEndSignupId,
} from "./data";
import { YearEndCouponCopy } from "./year-end-coupon-copy";
import { YearEndOfferCountdown } from "./year-end-offer-countdown";
import styles from "./year-end-offer.module.css";

const signupOffers = [
  {
    discount: "50%",
    type: "ONETIME",
    code: "THANKS26-DEAL50",
    stub: "linear-gradient(135deg, #cf2638, #a91029)",
    tint: "#fff0f0",
    ink: "#a91029",
  },
  {
    discount: "40%",
    type: "LIFETIME",
    code: "THANKS26-DEAL40",
    stub: "linear-gradient(135deg, #1a62ff, #0043ec)",
    tint: "#edf3ff",
    ink: "#0043ec",
  },
];
const renewalYears = [1, 2, 3];
const renewalMessage = "Xin chào! Tôi cần tư vấn ưu đãi gia hạn.";
const renewalMessengerHref = `${contactDetails.messenger}?text=${encodeURIComponent(renewalMessage)}`;

export function YearEndOffer() {
  return (
    <section
      id={yearEndOfferId}
      className={`${theme.yearEndOffer} ${styles.offer}`}
      aria-labelledby="canhme-year-end-title"
    >
      <header className={styles.header}>
        <p className={styles.badge}>
          <Gift size={16} aria-hidden="true" />
          <span>TRI ÂN CUỐI NĂM 2026</span>
        </p>
        <h2 id="canhme-year-end-title">
          ƯU ĐÃI ĐẾN 50% - GIA HẠN NHẬN THÊM TÀI NGUYÊN
        </h2>
        <YearEndOfferCountdown endsAt={yearEndOfferEndsAt} />
      </header>

      <div id={yearEndSignupId} className={styles.signup}>
        <div className={styles.blockHead}>
          <div className={styles.blockIntro}>
            <h3>Ưu đãi đăng ký mới</h3>
            <p>
              Áp dụng cho các dịch vụ VPS / Cloud Server phổ thông nguyên giá.
            </p>
          </div>
          <div className={styles.serviceLinks}>
            <Link className={styles.serviceLink} href={links.vps}>
              Xem VPS
            </Link>
            <Link className={styles.serviceLink} href={links.cloud}>
              Xem Cloud Server
            </Link>
          </div>
        </div>

        <div className={styles.vouchers}>
          {signupOffers.map(({ discount, type, code, stub, tint, ink }) => (
            <article
              key={code}
              className={styles.voucher}
              style={
                {
                  "--voucher-stub": stub,
                  "--voucher-tint": tint,
                  "--voucher-ink": ink,
                } as CSSProperties
              }
            >
              <div className={styles.voucherStub}>
                <span>Giảm</span>
                <strong>{discount}</strong>
              </div>
              <div className={styles.voucherBody}>
                <div className={styles.voucherMeta}>
                  <span className={styles.voucherType}>{type}</span>
                  <span className={styles.voucherCycle}>
                    Chu kỳ <strong>từ 1 năm</strong>
                  </span>
                </div>
                <YearEndCouponCopy code={code} />
              </div>
            </article>
          ))}
        </div>
      </div>

      <div id={yearEndRenewalId} className={styles.renewal}>
        <div className={styles.blockHead}>
          <div className={`${styles.blockIntro} ${styles.renewalIntro}`}>
            <h3>Ưu đãi khi gia hạn</h3>
            <p>
              Áp dụng cho tất cả dịch vụ VPS / Cloud Server, bao gồm gói phổ
              thông và Ưu đãi (Special Offers).
            </p>
          </div>
          <a className={styles.chatLink} href={renewalMessengerHref}>
            <MessageCircle size={18} aria-hidden="true" />
            <span>Chat với tư vấn viên</span>
          </a>
        </div>

        <div className={styles.renewalCards}>
          {renewalYears.map((years) => (
            <article key={years} className={styles.renewalCard}>
              <h4>Gia hạn {years} năm</h4>
              <div className={styles.renewalChoices}>
                <p className={styles.renewalChoice}>
                  <strong>+{years}</strong>
                  <span>GB RAM</span>
                </p>
                <span className={styles.renewalOr}>hoặc</span>
                <p className={styles.renewalChoice}>
                  <strong>+{years}</strong>
                  <span>vCPU</span>
                </p>
              </div>
              <p className={styles.renewalBonus}>
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M12 13v6M9 16h6" />
                </svg>
                <span>
                  Thêm <strong>{years} tháng</strong> sử dụng
                </span>
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
