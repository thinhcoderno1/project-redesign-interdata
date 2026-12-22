import { FaqSection } from "@/components/black-friday/faq-section";
import { PromotionGroupsCta } from "@/components/black-friday/promotion-groups-cta";
import { contactDetails } from "@/data/contact";
import { links } from "@/data/content";
import { flashSale1212Visible } from "@/data/promotions";
import { getCanhMeSaleRelease } from "@/lib/canh-me-flash-sale";
import type { CanhMeProduct } from "@/lib/canh-me-pricing";
import Hero from "./Hero";
import { CanhMeBuyTwoGetOne } from "./buy-two-get-one";
import HotDeals from "./HotDeals";
import InfoSection from "./InfoSection";
import { CanhMeFlashSale } from "./flash-sale";
import { CanhMeSaleProvider } from "./flash-sale-release";
import { FlyingVouchers } from "./flying-vouchers";
import { CanhMeSectionNav } from "./section-nav";
import { YearEndOffer } from "./year-end-offer";
import {
  canhMeAmdGid,
  faqs,
  getDealProgramId,
  shouldShowBuyTwoGetOne,
  shouldShowYearEndOffer,
  visibleDeals,
  yearEndRenewalId,
  yearEndSignupId,
} from "./data";
import styles from "./canh-me.module.css";
import theme from "./canh-me-theme.module.css";

const bundleDiscount = "35%";
const bundleConsultationMessage = `Tư vấn giúp tôi chương trình Mua 2 Tặng 1 - Giảm ${bundleDiscount} định kỳ`;
const bundleMessengerHref = `${contactDetails.messenger}?text=${encodeURIComponent(bundleConsultationMessage)}`;

export function CanhMePage({
  pricingByGid,
}: {
  pricingByGid: Record<number, CanhMeProduct[]>;
}) {
  const showBuyTwoGetOne = shouldShowBuyTwoGetOne();
  const showYearEndOffer = shouldShowYearEndOffer();
  const amdDeal = flashSale1212Visible
    ? visibleDeals.find(({ gid }) => gid === canhMeAmdGid)
    : undefined;

  return (
    <main id="main-content" className={`${styles.page} ${theme.theme} cm-page`}>
      <Hero />
      <CanhMeSaleProvider
        initiallyEnded={getCanhMeSaleRelease().status === "ended"}
      >
        <CanhMeSectionNav
          sectionLinks={[
            ...(showBuyTwoGetOne
              ? [{ id: "mua-2-tang-1", label: "Mua 2 Tặng 1" }]
              : []),
            ...visibleDeals.map((deal) => ({
              id: getDealProgramId(deal),
              label: deal.navigationLabel ?? deal.eyebrow,
              ...(deal.id === "canhme-platinum-performance-2026"
                ? { badge: { label: "Nổi bật", tone: "featured" as const } }
                : {}),
            })),
            ...(amdDeal
              ? [{ id: "flash-sale", label: "Flash Sale 12.12" }]
              : []),
            ...(showYearEndOffer
              ? [
                  {
                    id: "uu-dai-50",
                    targetId: yearEndSignupId,
                    label: "ƯU ĐÃI 50%",
                    badge: { label: "Mới", tone: "new" as const },
                  },
                  {
                    id: "uu-dai-gia-han",
                    targetId: yearEndRenewalId,
                    label: "ƯU ĐÃI GIA HẠN",
                    badge: { label: "Mới", tone: "new" as const },
                  },
                ]
              : []),
          ]}
        />
        {showBuyTwoGetOne && (
          <CanhMeBuyTwoGetOne
            discount={bundleDiscount}
            contactHref={bundleMessengerHref}
            planHrefs={{ vps: links.vps, cloud: links.cloud }}
            className={theme.bundleOffer}
          />
        )}
        <HotDeals deals={visibleDeals} pricingByGid={pricingByGid} />
        {amdDeal && (
          <CanhMeFlashSale amdPricingHref={`#${getDealProgramId(amdDeal)}`} />
        )}
      </CanhMeSaleProvider>
      <div id="zalo-hot-deals" className="cm-zalo-section">
        <PromotionGroupsCta
          patternClassName={theme.communityPattern}
          decoration={
            <FlyingVouchers
              className={theme.communityVouchers}
              positions={[
                theme.communityVoucherTop,
                theme.communityVoucherRight,
                theme.communityVoucherBottom,
              ]}
            />
          }
        />
      </div>
      {showYearEndOffer && <YearEndOffer />}
      <FaqSection
        id="cau-hoi-thuong-gap"
        className={theme.closingFaq}
        headingId="canhme-faq-title"
        title="Một số câu hỏi thường gặp"
        description="Cách chọn cấu hình, đọc giá và kiểm tra điều kiện ưu đãi trước khi đặt hàng."
        items={faqs.map(([question, answer]) => ({ question, answer }))}
      />
      <InfoSection />
    </main>
  );
}
