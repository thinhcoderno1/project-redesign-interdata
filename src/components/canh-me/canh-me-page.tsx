import { BuyTwoGetOne } from "@/components/black-friday/buy-two-get-one";
import { FaqSection } from "@/components/black-friday/faq-section";
import { PromotionGroupsCta } from "@/components/black-friday/promotion-groups-cta";
import { links } from "@/data/content";
import Hero from "./Hero";
import HotDeals from "./HotDeals";
import InfoSection from "./InfoSection";
import { CanhMeSectionNav } from "./section-nav";
import { faqs, getDealProgramId, showBuyTwoGetOne, visibleDeals } from "./data";
import type { CanhMeProduct } from "@/lib/canh-me-pricing";
import styles from "./canh-me.module.css";
import theme from "./canh-me-theme.module.css";

const bundleDiscount = "35% ĐỊNH KỲ";

export function CanhMePage({
  pricingByGid,
}: {
  pricingByGid: Record<number, CanhMeProduct[]>;
}) {
  return (
    <main id="main-content" className={`${styles.page} ${theme.theme} cm-page`}>
      <Hero />
      <CanhMeSectionNav
        sectionLinks={[
          ...(showBuyTwoGetOne
            ? [{ id: "mua-2-tang-1", label: "Mua 2 Tặng 1" }]
            : []),
          ...visibleDeals.map((deal) => ({
            id: getDealProgramId(deal),
            label: deal.navigationLabel ?? deal.eyebrow,
          })),
        ]}
      />
      {showBuyTwoGetOne && (
        <BuyTwoGetOne
          minimumPurchaseYears={1}
          discountLabel={`-${bundleDiscount} / DỊCH VỤ`}
          planLinks={{ vps: links.vps, cloud: links.cloud }}
          className={theme.bundlePalette}
          description={
            <>
              Giảm <strong>{bundleDiscount}</strong> cho các dịch vụ VPS / Cloud
              Server.
            </>
          }
        />
      )}
      <HotDeals deals={visibleDeals} pricingByGid={pricingByGid} />
      <div id="zalo-hot-deals" className="cm-zalo-section">
        <PromotionGroupsCta patternClassName={theme.communityPattern} />
      </div>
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
