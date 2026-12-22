import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { CouponCopyButton } from "@/components/black-friday/coupon-copy-button";
import { contactDetails } from "@/data/contact";
import { links } from "@/data/content";
import theme from "./canh-me-theme.module.css";
import { yearEndOfferEndsAt, yearEndOfferId } from "./data";
import { YearEndOfferCountdown } from "./year-end-offer-countdown";
import styles from "./year-end-offer.module.css";

const signupOffers = [
  { discount: "50%", type: "ONETIME", code: "THANKS26-DEAL50" },
  { discount: "40%", type: "LIFETIME", code: "THANKS26-DEAL40" },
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
        <p className={styles.badge}>Tri ân cuối năm 2026</p>
        <h2 id="canhme-year-end-title">
          Ưu đãi đến <span>50%</span> · Gia hạn nhận thêm tài nguyên
        </h2>
        <YearEndOfferCountdown endsAt={yearEndOfferEndsAt} />
      </header>

      <div className={styles.offerGrid}>
        <div className={styles.panel}>
          <h3>Ưu đãi đăng ký mới</h3>
          <ul className={styles.signupList}>
            {signupOffers.map(({ discount, type, code }) => (
              <li key={code} className={styles.voucher}>
                <div className={styles.voucherSummary}>
                  <strong>Giảm {discount}</strong>
                  <span>{type} · Chu kỳ từ 1 năm</span>
                </div>
                <CouponCopyButton
                  code={code}
                  label={type}
                  className={styles.couponButton}
                  showActionLabel
                />
              </li>
            ))}
          </ul>
          <p className={styles.conditions}>
            Áp dụng cho các dịch vụ VPS / Cloud Server phổ thông nguyên giá.
          </p>
          <div className={styles.serviceLinks}>
            <Link className={styles.serviceLink} href={links.vps}>
              Xem VPS <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className={styles.serviceLink} href={links.cloud}>
              Xem Cloud Server <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className={styles.panel}>
          <h3>Ưu đãi khi gia hạn</h3>
          <dl className={styles.renewalList}>
            {renewalYears.map((years) => (
              <div key={years} className={styles.renewalRow}>
                <dt>{years} năm</dt>
                <dd>
                  <p>
                    <strong>+{years} GB RAM</strong> hoặc{" "}
                    <strong>+{years} vCPU</strong>
                  </p>
                  <p>
                    Thêm <strong>{years} tháng</strong> sử dụng
                  </p>
                </dd>
              </div>
            ))}
          </dl>
          <p className={styles.conditions}>
            Áp dụng cho tất cả dịch vụ VPS / Cloud Server, bao gồm gói phổ thông
            và Ưu đãi (Special Offers).
          </p>
          <div className={styles.serviceLinks}>
            <a className={styles.serviceLink} href={renewalMessengerHref}>
              <MessageCircle size={17} aria-hidden="true" /> Chat với tư vấn
              viên
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
