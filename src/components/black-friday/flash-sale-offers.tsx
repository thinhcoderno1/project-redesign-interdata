"use client";

import {
  ArrowRight,
  CalendarDays,
  Cloud,
  Gift,
  Info,
  LockKeyhole,
  Server,
  Zap,
} from "lucide-react";
import {
  blackFridayFlashSale,
  blackFridayFlashSaleConditions,
  blackFridayFlashSaleUpcomingDates,
} from "@/data/black-friday";
import {
  blackFridayFlashSaleFreeOffers,
  blackFridayFlashSaleGroups,
  type PublishedFlashSaleOffer,
} from "@/data/black-friday-flash-sale";
import { blackFriday2026Banner } from "@/data/promotions";
import { splitCountdown } from "@/lib/flash-sale";
import { CouponCopyButton } from "./coupon-copy-button";
import { useFlashSaleRelease } from "./use-flash-sale-release";
import styles from "./flash-sale-offers.module.css";

const groupIcons = { vps: Server, cloud: Cloud };
const countdownLabels = ["Ngày", "Giờ", "Phút", "Giây"];
const hourFormat = new Intl.DateTimeFormat("vi-VN", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Ho_Chi_Minh",
});
const dayFormat = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

function slotLabel(date: string) {
  return hourFormat.format(new Date(date)).replace(/:00$/, "H");
}

function OfferAction({
  ended,
  label,
  offer,
}: {
  ended: boolean;
  label: string;
  offer?: PublishedFlashSaleOffer;
}) {
  if (!offer) {
    return (
      <div className={styles.locked}>
        <LockKeyhole size={14} aria-hidden="true" />
        {ended ? "Đã kết thúc" : "Mã đang cập nhật"}
      </div>
    );
  }

  return (
    <>
      <p className={styles.codeLabel}>Nhập mã</p>
      <CouponCopyButton
        code={Array.from(offer.code).join(" ")}
        label={label}
        className={styles.copy}
      />
      <a
        className={styles.register}
        href={offer.checkoutHref}
        rel="nofollow"
        aria-label={`Đăng ký ngay ${label}`}
      >
        Đăng ký ngay <ArrowRight size={16} aria-hidden="true" />
      </a>
    </>
  );
}

export function FlashSaleOffers() {
  const { release, remainingSeconds, syncFailed } = useFlashSaleRelease();
  const startsAt = release?.startsAt ?? blackFridayFlashSale.startsAt;
  const nextStartsAt = release
    ? release.nextStartsAt
    : blackFridayFlashSaleUpcomingDates[0];
  const live = release?.status === "live";
  const ended =
    release?.status === "ended" ||
    (live && !nextStartsAt && remainingSeconds === 0);
  const publishedOffers = live && remainingSeconds !== 0 ? release.offers : {};
  const countdownTarget = live ? nextStartsAt : startsAt;
  const values =
    remainingSeconds === null ? null : splitCountdown(remainingSeconds);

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
              <Zap size={15} aria-hidden="true" /> {blackFriday2026Banner.title}
            </p>
            <h2 id="flash-sale-title">
              Flash <span>Sale</span>
            </h2>
            {startsAt && (
              <p className={styles.event}>
                <CalendarDays size={17} aria-hidden="true" />
                <time dateTime={startsAt}>
                  {slotLabel(startsAt)} · {dayFormat.format(new Date(startsAt))}
                </time>
              </p>
            )}
            {nextStartsAt && (
              <p className={styles.upcoming}>
                Khung giờ tiếp theo{" "}
                <time dateTime={nextStartsAt}>{slotLabel(nextStartsAt)}</time>
              </p>
            )}
          </div>
          <div className={styles.clock}>
            {values && countdownTarget ? (
              <div
                className={styles.countdown}
                role="timer"
                aria-live="off"
                aria-label={`Khung ${slotLabel(countdownTarget)}, ${values
                  .map((value, index) => `${value} ${countdownLabels[index]}`)
                  .join(", ")}`}
              >
                {values.map((value, index) => (
                  <div key={countdownLabels[index]} aria-hidden="true">
                    <strong>{value}</strong>
                    <span>{countdownLabels[index]}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.clockHeading}>
                {ended && "Flash Sale đã kết thúc."}
                {!ended && live &&
                  (Object.keys(publishedOffers).length
                    ? "Flash Sale đang diễn ra."
                    : "Mã ưu đãi đang cập nhật.")}
                {!ended && !live &&
                  (syncFailed
                    ? "Đang thử đồng bộ giờ mở lại…"
                    : "Đang đồng bộ giờ mở sale…")}
              </p>
            )}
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
            const publishedOffer = publishedOffers[offer.id];
            return (
              <article
                className={`${styles.giftTicket} ${styles.free}`}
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
                    {publishedOffer?.specs && <p>{publishedOffer.specs}</p>}
                    {"subtitle" in offer && <p>{offer.subtitle}</p>}
                    {publishedOffer?.cycle && (
                      <p>Chu kỳ {publishedOffer.cycle}</p>
                    )}
                  </div>
                </div>
                <div className={styles.freePrice}>
                  0<span>đ</span>
                </div>
                <div className={styles.freeEnd}>
                  <OfferAction
                    ended={ended}
                    label={`${offer.plan} miễn phí`}
                    offer={publishedOffer}
                  />
                </div>
              </article>
            );
          })}
        </section>

        {blackFridayFlashSaleGroups.map(({ id, title, offers }) => {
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
                {offers.map(({ id: offerId, plan, discount }) => {
                  const publishedOffer = publishedOffers[offerId];
                  return (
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
                          {plan}
                          {publishedOffer?.specs && (
                            <span className={styles.specs}>
                              {publishedOffer.specs}
                            </span>
                          )}
                        </h4>
                        {publishedOffer?.cycle && (
                          <p className={styles.cycle}>
                            Chu kỳ {publishedOffer.cycle}
                          </p>
                        )}
                      </div>
                      <div className={styles.ticketEnd}>
                        <OfferAction
                          ended={ended}
                          label={`${plan} giảm ${discount}%`}
                          offer={publishedOffer}
                        />
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}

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
