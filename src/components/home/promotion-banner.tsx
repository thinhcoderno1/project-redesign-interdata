import {
  discountLabel,
  homePromotionCampaign,
  homePromotionOffers,
} from "@/data/home-promotion";
import { PromotionBannerMain, PromotionClock } from "./promotion-banner-main";
import { PromotionExpiry, PromotionExpiryScript } from "./promotion-expiry";
import { PromotionOfferLink } from "./promotion-offer-link";
import styles from "./promotion-banner.module.css";

const offers = homePromotionOffers.map((offer) => ({
  ...offer,
  endsAt: offer.endsAt ? Date.parse(offer.endsAt) : null,
}));

/** The latest deadline, or null when anything in the group never expires. */
function lastDeadline(deadlines: (number | null)[]) {
  return deadlines.reduce<number | null>(
    (last, endsAt) =>
      last === null || endsAt === null ? null : Math.max(last, endsAt),
    0,
  );
}

export function PromotionBanner() {
  const { codes, endsAt, plansHref } = homePromotionCampaign;
  const offersEndAt = lastDeadline(offers.map((offer) => offer.endsAt));

  return (
    <PromotionExpiry
      as="section"
      endsAt={lastDeadline([endsAt, offersEndAt])}
      id="uu-dai"
      className={`${styles.banner} container`}
      aria-label="Chương trình ưu đãi"
    >
      <div className={styles.card}>
        <PromotionExpiry as="div" endsAt={endsAt} className={styles.top}>
          <PromotionBannerMain codes={codes} plansHref={plansHref} />
          <PromotionClock endsAt={endsAt} />
        </PromotionExpiry>
        <PromotionExpiry
          as="ul"
          endsAt={offersEndAt}
          className={styles.offers}
          aria-label="Ưu đãi khác"
        >
          {offers.map((offer) => (
            <PromotionExpiry
              as="li"
              key={offer.name}
              endsAt={offer.endsAt}
              className={styles.offer}
            >
              <PromotionOfferLink href={offer.href} name={offer.name}>
                <span className={styles.offerName}>
                  {offer.name}{" "}
                  <span className={styles.badge}>
                    {discountLabel(offer.percent)}
                  </span>
                </span>
                <span className={styles.offerDetail}>{offer.detail}</span>
                <span className={styles.offerPrice}>
                  {offer.price}
                  {offer.oldPrice && (
                    <>
                      {" "}
                      <s>{offer.oldPrice}</s>
                    </>
                  )}
                </span>
              </PromotionOfferLink>
            </PromotionExpiry>
          ))}
        </PromotionExpiry>
      </div>
      <PromotionExpiryScript />
    </PromotionExpiry>
  );
}
