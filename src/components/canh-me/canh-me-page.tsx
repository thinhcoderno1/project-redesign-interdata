import { BuyTwoGetOne } from "@/components/black-friday/buy-two-get-one";
import { FaqSection } from "@/components/black-friday/faq-section";
import { PromotionGroupsCta } from "@/components/black-friday/promotion-groups-cta";
import Hero from "./Hero";
import HotDeals from "./HotDeals";
import InfoSection from "./InfoSection";
import { CanhMeSectionNav } from "./section-nav";
import { faqs, getDealProgramId, visibleDeals } from "./data";
import type { ApiProduct } from "@/lib/canh-me-pricing";
import styles from "./canh-me.module.css";
import theme from "./canh-me-theme.module.css";

const bundleDiscount = "35%";

export function CanhMePage({
  pricingByGid,
}: {
  pricingByGid: Record<number, ApiProduct[]>;
}) {
  return (
    <main id="main-content" className={`${styles.page} ${theme.theme} cm-page`}>
      <Hero />
      <CanhMeSectionNav
        sectionLinks={[
          { id: "mua-2-tang-1", label: "Mua 2 Tặng 1" },
          ...visibleDeals.map((deal) => ({
            id: getDealProgramId(deal),
            label: deal.navigationLabel ?? deal.eyebrow,
          })),
        ]}
      />
      <BuyTwoGetOne
        minimumPurchaseYears={1}
        discountLabel={`-${bundleDiscount} TRỌN ĐỜI / DỊCH VỤ`}
        className={theme.bundlePalette}
        description={
          <>
            Giảm <strong>{bundleDiscount} TRỌN ĐỜI</strong> cho các dịch vụ VPS
            / Cloud Server.
          </>
        }
      />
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
