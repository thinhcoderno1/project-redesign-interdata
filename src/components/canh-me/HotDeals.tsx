"use client";

import { MobilePricingSlider } from "@/components/shared/mobile-pricing-slider";
import { checkoutUrl, formatVnd } from "@/data/vps-pricing";
import { blackFridayPlatinumBestPlans } from "@/data/black-friday";
import {
  CalendarDays,
  ChevronDown,
  Cpu,
  Gauge,
  Globe,
  HardDrive,
  Headset,
  Infinity as InfinityIcon,
  KeyRound,
  Network,
  Server,
  Shield,
  ShieldBan,
  TicketPercent,
  Timer,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import {
  blackFridayPlatinumDeal,
  canhMeAmdGid,
  getDealProgramId,
  ORIGINAL_PRICE_BY_PID,
  type DealHighlight,
  type DealProgram,
} from "./data";
import type { BlackFridayProduct } from "@/lib/black-friday-pricing";
import type { CanhMeProduct, PricingPeriod } from "@/lib/canh-me-pricing";
import {
  formatVNDPrice,
  getProductOrderUrl,
  parseDescriptionSpecs,
  PERIOD_LABEL,
  PERIOD_SUFFIX,
} from "@/lib/canh-me-pricing";
import { CheckIcon } from "./Icons";
import { withAssetPrefix } from "./assets";
import { CanhMeEyebrow } from "./eyebrow";
import { CanhMeCoupon, useCanhMeSaleOffers } from "./flash-sale-release";
import { VpsDealCard, type VpsPlanStyle } from "./vps-deal-card";
import introStyles from "./program-intro.module.css";
import vpsStyles from "./vps-deal-card.module.css";
import blackFridayStyles from "@/components/black-friday/black-friday.module.css";
import promotionStyles from "@/components/black-friday/promotion-groups-cta.module.css";

const vpsGridLayouts = {
  amd: vpsStyles.amdGrid,
  platinum: "",
  server: vpsStyles.balancedGrid,
};

function getCollapsedSpecCount(specs: string[]) {
  const networkPortIndex = specs.findIndex(
    (spec) =>
      spec.toLowerCase().includes("network port") ||
      spec.toLowerCase().includes("đường truyền"),
  );
  return networkPortIndex >= 0 ? networkPortIndex + 1 : specs.length;
}

const highlightIcons = {
  access: KeyRound,
  antiDdos: ShieldBan,
  automation: Workflow,
  bandwidth: Gauge,
  billingCycle: CalendarDays,
  discount: TicketPercent,
  firewall: Shield,
  ipv4: Globe,
  network: Network,
  processor: Cpu,
  resources: Server,
  storage: HardDrive,
  support: Headset,
  unlimitedBandwidth: InfinityIcon,
  uptime: Timer,
} satisfies Record<DealHighlight["icon"], LucideIcon>;

function ProgramDescription({ description }: Pick<DealProgram, "description">) {
  if (typeof description === "string") {
    return (
      <p
        className={`${introStyles.descriptionGroup} ${introStyles.description}`}
      >
        {description}
      </p>
    );
  }

  return (
    <div className={introStyles.descriptionGroup}>
      <ul
        className={introStyles.highlightBar}
        role="list"
        aria-label="Điểm nổi bật"
      >
        {description.highlights.map(({ label, icon }) => {
          const Icon = highlightIcons[icon];

          return (
            <li key={label}>
              <Icon size={14} strokeWidth={2} aria-hidden="true" />
              {label}
            </li>
          );
        })}
      </ul>
      <p className={`${introStyles.description} ${introStyles.useCases}`}>
        <strong>{description.useCasesLead ?? "Tối ưu cho"}</strong>{" "}
        {description.useCases}
      </p>
      {description.details && (
        <p className={introStyles.description}>{description.details}</p>
      )}
    </div>
  );
}

const PERIOD_MONTHS: Record<PricingPeriod, number> = {
  monthly: 1,
  quarterly: 3,
  semiannually: 6,
  annually: 12,
  biennially: 24,
  triennially: 36,
};

function getProgramPeriods(program: DealProgram): PricingPeriod[] {
  return program.pricingPeriods?.length
    ? program.pricingPeriods
    : [program.pricingPeriod ?? "annually"];
}

function getDefaultProgramPeriod(program: DealProgram): PricingPeriod {
  const periods = getProgramPeriods(program);
  return program.defaultPricingPeriod &&
    periods.includes(program.defaultPricingPeriod)
    ? program.defaultPricingPeriod
    : periods[0];
}

function parseFormattedVNDPrice(value: string): number {
  const normalized = value.replace(/[^\d]/g, "");
  return normalized ? Number(normalized) : 0;
}

function formatMonthlyEquivalentVNDPrice(
  value: string,
  period: PricingPeriod,
): string {
  const num = parseFloat(value);
  if (!num || num <= 0) return "";
  return (
    Math.round(num / PERIOD_MONTHS[period]).toLocaleString("vi-VN") + "\u0111"
  );
}

function formatOriginalMonthlyEquivalentVNDPrice(
  value: string | undefined,
  period: PricingPeriod,
): string | undefined {
  if (!value) return undefined;
  const num = parseFormattedVNDPrice(value);
  if (!num || num <= 0) return undefined;
  return (
    Math.round(num / PERIOD_MONTHS[period]).toLocaleString("vi-VN") + " \u0111"
  );
}

function getDealCardDetails(
  product: CanhMeProduct,
  program: DealProgram,
  period: PricingPeriod,
) {
  const rawPrice = product.pricing.VND[period];
  if ("referencePrices" in product) {
    const cycle = blackFridayPlatinumBestPlans.cycles.find(
      ({ key }) => key === period,
    )?.key;
    const referencePrice = cycle && product.referencePrices[cycle];
    return {
      specs: [],
      price: rawPrice === undefined ? "" : formatVnd(rawPrice),
      originalPrice: referencePrice && formatVnd(referencePrice.amount),
      originalPriceLabel:
        referencePrice &&
        (referencePrice.source === "estimate"
          ? "Giá tham chiếu ước tính theo bảng tài nguyên VPS Platinum Viettel"
          : "Giá tham chiếu VPS Platinum Viettel"),
      href: rawPrice === undefined ? "/lien-he/" : checkoutUrl(product, period),
    };
  }
  const monthlyEquivalent = program.showMonthlyEquivalentPrice;
  const price = rawPrice
    ? monthlyEquivalent
      ? formatMonthlyEquivalentVNDPrice(rawPrice, period)
      : formatVNDPrice(rawPrice)
    : "";
  const amdReferencePrice = product.amdReferencePrices?.[period];
  const originalPrice = amdReferencePrice
    ? formatVnd(amdReferencePrice.amount)
    : ORIGINAL_PRICE_BY_PID[product.pid]?.[period];
  return {
    specs: parseDescriptionSpecs(product.description),
    price,
    originalPrice: monthlyEquivalent
      ? formatOriginalMonthlyEquivalentVNDPrice(originalPrice, period)
      : originalPrice,
    originalPriceLabel:
      amdReferencePrice &&
      (amdReferencePrice.source === "estimate"
        ? "Giá gốc ước tính theo VPS AMD Gen 3 và chênh lệch tài nguyên"
        : "Giá gốc VPS AMD Gen 3"),
    billingSummary:
      price && monthlyEquivalent && rawPrice
        ? `Thanh toán ${formatVNDPrice(rawPrice)} / ${PERIOD_LABEL[period]}`
        : undefined,
    href: price
      ? getProductOrderUrl(product, period, program.checkoutWithProductUrl)
      : "/lien-he/",
  };
}

function DealCard({
  name,
  specs,
  href,
  featured,
  featuredLabel = "Gói được lựa chọn nhiều",
  price,
  originalPrice,
  originalPriceLabel,
  period,
  billingSummary,
  isExpanded,
  onToggle,
  vpsCard,
}: {
  name: string;
  specs: string[];
  href: string;
  featured: boolean;
  featuredLabel?: string;
  price: string;
  originalPrice?: string;
  originalPriceLabel?: string;
  period: string;
  billingSummary?: string;
  isExpanded: boolean;
  onToggle?: () => void;
  vpsCard?: {
    variant: VpsPlanStyle;
    campaignProduct?: BlackFridayProduct;
    reserveReferencePrice: boolean;
    coupon?: ReactNode;
  };
}) {
  const collapsedSpecCount = onToggle
    ? getCollapsedSpecCount(specs)
    : specs.length;
  const visibleSpecs = isExpanded ? specs : specs.slice(0, collapsedSpecCount);
  const hasDetails = specs.length > collapsedSpecCount;

  if (vpsCard) {
    return (
      <VpsDealCard
        {...vpsCard}
        name={name}
        specs={visibleSpecs}
        featuredLabel={featured ? featuredLabel : undefined}
        price={price}
        originalPrice={originalPrice}
        originalPriceLabel={originalPriceLabel}
        period={period}
        billingSummary={billingSummary}
        href={href}
        isExpanded={isExpanded}
        onToggle={hasDetails ? onToggle : undefined}
      />
    );
  }

  return (
    <article
      className={`cm-deal-card cm-standard-card ${featured ? "is-featured" : ""}`}
    >
      {featured ? (
        <div className="cm-featured-label cm-standard-featured-label">
          {featuredLabel}
        </div>
      ) : null}
      <div className="cm-deal-body">
        <div className="cm-deal-top">
          <h3>{name}</h3>
        </div>
        <ul>
          {visibleSpecs.map((spec) => (
            <li key={spec}>
              <CheckIcon />
              {spec}
            </li>
          ))}
        </ul>
        {hasDetails ? (
          <button
            className="cm-deal-toggle cm-standard-deal-toggle"
            onClick={onToggle}
            type="button"
            aria-expanded={isExpanded}
          >
            {isExpanded ? "Thu gọn" : "Xem chi tiết"}
            <span>{isExpanded ? "⌃" : "⌄"}</span>
          </button>
        ) : null}
        <div className="cm-price-wrap">
          {originalPrice && price ? (
            <del className="cm-original-price">
              {originalPrice}
              <span>{period}</span>
            </del>
          ) : null}
          <div className="cm-price cm-standard-price">
            {price || "Liên hệ"}
            {price && <span>{period}</span>}
          </div>
        </div>
        {billingSummary && <p className="cm-price-summary">{billingSummary}</p>}
        <a
          href={href || "https://www.facebook.com/interdata.com.vn"}
          target="_blank"
          rel="noopener noreferrer"
        >
          {price ? "Đăng ký ngay" : "Liên hệ tư vấn"}
        </a>
      </div>
    </article>
  );
}

export default function HotDeals({
  deals,
  pricingByGid,
}: {
  deals: DealProgram[];
  pricingByGid: Record<number, CanhMeProduct[]>;
}) {
  const { offers, status } = useCanhMeSaleOffers();
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>(
    {},
  );
  const [collapsedPrograms, setCollapsedPrograms] = useState<
    Record<string, boolean>
  >({});
  const [activePeriods, setActivePeriods] = useState<
    Partial<Record<string, PricingPeriod>>
  >({});

  const toggleCard = (key: string) =>
    setExpandedCards((current) => ({ ...current, [key]: !current[key] }));
  const toggleProgram = (key: string) =>
    setCollapsedPrograms((current) => ({ ...current, [key]: !current[key] }));
  const selectPeriod = (key: string, period: PricingPeriod) =>
    setActivePeriods((current) => ({ ...current, [key]: period }));

  return (
    <section className="cm-section cm-hotdeals" id="hotdeals">
      <div className="cm-section-heading">
        <CanhMeEyebrow icon={TicketPercent}>
          Tối ưu chi phí đến 81%
        </CanhMeEyebrow>
        <h2>BEST OFFER PLANS</h2>
        <p>
          Các chương trình ưu đãi VPS và Cloud Server nổi bật, tối ưu chi phí
          cho từng nhu cầu triển khai.
        </p>
      </div>
      {deals.map((program) => {
        const programId = getDealProgramId(program);
        const showAmdCoupon = program.gid === canhMeAmdGid && status !== "ended";
        const isBlackFridayPlatinum =
          program.gid === blackFridayPlatinumDeal.gid;
        const programKey = program.id
          ? `${program.id}-pricing`
          : `canhme-pricing-${program.gid}`;
        const isProgramCollapsed = collapsedPrograms[programKey] ?? false;
        const apiProducts = pricingByGid[program.gid] ?? [];
        const visibleApiProducts = program.hiddenProductPids?.length
          ? apiProducts.filter(
              (product) => !program.hiddenProductPids?.includes(product.pid),
            )
          : apiProducts;
        const availablePeriods = visibleApiProducts.length
          ? getProgramPeriods(program)
          : [];
        const selectedPeriod = activePeriods[programKey];
        const period =
          selectedPeriod && availablePeriods.includes(selectedPeriod)
            ? selectedPeriod
            : getDefaultProgramPeriod(program);
        const amdOffer = showAmdCoupon ? offers?.amd[period] : undefined;
        const periodSuffix = program.showMonthlyEquivalentPrice
          ? PERIOD_SUFFIX.monthly
          : PERIOD_SUFFIX[period];
        const gridCols =
          program.gridColumns ?? (visibleApiProducts.length === 4 ? 4 : 3);
        const gridClass =
          gridCols === 2 ? "is-two" : gridCols === 4 ? "is-four" : "";
        const pricingCards = isProgramCollapsed
          ? []
          : visibleApiProducts.map((product) => ({
              product,
              details: getDealCardDetails(product, program, period),
            }));
        const reserveReferencePrice = pricingCards.some(({ details }) =>
          Boolean(details.originalPrice && details.price),
        );
        const gridStyle = program.vpsCard
          ? `${blackFridayStyles.planGrid} ${blackFridayStyles.promotionPalette} ${vpsStyles.grid} ${vpsGridLayouts[program.vpsCard]}`
          : "cm-standard-grid";

        return (
          <section
            className="cm-deal-program"
            id={programId}
            key={programKey}
            aria-labelledby={`${programId}-title`}
          >
            <div
              className={`cm-program-intro ${promotionStyles.surface} ${introStyles.intro}`}
            >
              <div className={promotionStyles.perspective} aria-hidden="true" />
              <div className={introStyles.artwork}>
                <Image
                  src={withAssetPrefix("/offer-server.svg")}
                  alt=""
                  width={160}
                  height={160}
                  unoptimized
                />
              </div>
              <h3
                id={`${programId}-title`}
                className={`cm-program-eyebrow ${introStyles.title}`}
              >
                {program.eyebrow}
              </h3>
              <div className={`cm-program-copy ${introStyles.copy}`}>
                <p
                  className={`${introStyles.subheading} ${promotionStyles.highlight}`}
                >
                  {program.title}
                </p>
                <ProgramDescription description={program.description} />
                <p className={`cm-program-note ${introStyles.note}`}>
                  <TicketPercent size={16} aria-hidden="true" />
                  <span>
                    {program.note ??
                      "Có thể kết thúc sớm hơn dự kiến, do số lượng ưu đãi có hạn"}
                  </span>
                </p>
              </div>
            </div>
            {!isBlackFridayPlatinum && !program.hideCollapseToggle && (
              <div className={introStyles.controls}>
                <button
                  aria-controls={programKey}
                  aria-expanded={!isProgramCollapsed}
                  className={`cm-program-pricing-toggle ${introStyles.toggle}`}
                  onClick={() => toggleProgram(programKey)}
                  type="button"
                >
                  {isProgramCollapsed ? "Chi tiết" : "Thu gọn"}
                  <ChevronDown size={16} aria-hidden="true" />
                </button>
              </div>
            )}
            {isProgramCollapsed ? null : (
              <>
                {availablePeriods.length > 1 ? (
                  <div
                    className={`${blackFridayStyles.billingControl} ${blackFridayStyles.promotionPalette} ${introStyles.billingControl}`}
                  >
                    <span className={blackFridayStyles.cycleLabel}>
                      Chu kỳ thanh toán
                    </span>
                    <div
                      className={`cm-period-tabs ${blackFridayStyles.billingTabs} ${introStyles.billingTabs}`}
                      role="group"
                      aria-label={`Chu kỳ thanh toán ${program.eyebrow}`}
                    >
                      {availablePeriods.map((item) => {
                        const discount =
                          isBlackFridayPlatinum &&
                          blackFridayPlatinumBestPlans.cycles.find(
                            ({ key }) => key === item,
                          )?.badgeDiscount;
                        const discountId = `${programKey}-${item}-discount`;
                        return (
                          <button
                            key={item}
                            onClick={() => selectPeriod(programKey, item)}
                            type="button"
                            aria-label={PERIOD_LABEL[item]}
                            aria-pressed={item === period}
                            aria-controls={programKey}
                            aria-describedby={discount ? discountId : undefined}
                          >
                            {PERIOD_LABEL[item]}
                            {discount && (
                              <span
                                className={blackFridayStyles.cycleSavingsTag}
                              >
                                <span className="sr-only" id={discountId}>
                                  Giảm {discount}%
                                </span>
                                <span aria-hidden="true">-{discount}%</span>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
                <MobilePricingSlider
                  className={`cm-deal-grid ${gridClass} ${gridStyle}`}
                  id={programKey}
                >
                  {visibleApiProducts.length === 0 && (
                    <p className="cm-pricing-unavailable" role="status">
                      Bảng giá đang được cập nhật. Vui lòng liên hệ InterData để
                      nhận báo giá phù hợp.
                    </p>
                  )}
                  {pricingCards.map(({ product, details }, i) => {
                    const toggleKey = `${programKey}:${product.pid}`;

                    return (
                      <DealCard
                        {...details}
                        key={product.pid}
                        name={product.name}
                        featured={
                          program.featuredPid
                            ? program.featuredPid === product.pid
                            : program.featuredIndex === i
                        }
                        featuredLabel={program.featuredLabel}
                        period={periodSuffix}
                        isExpanded={expandedCards[toggleKey] ?? false}
                        onToggle={
                          program.showFullSpecs
                            ? undefined
                            : () => toggleCard(toggleKey)
                        }
                        vpsCard={
                          program.vpsCard
                            ? {
                                variant: program.vpsCard,
                                campaignProduct:
                                  "referencePrices" in product
                                    ? product
                                    : undefined,
                                reserveReferencePrice,
                                coupon: showAmdCoupon ? (
                                  <>
                                    <CanhMeCoupon
                                      code={amdOffer?.code}
                                      label={`${product.name} ${PERIOD_LABEL[period]}`}
                                      ended={false}
                                    />
                                    {amdOffer && (
                                      <p className={vpsStyles.couponBenefits}>
                                        Giảm thêm {amdOffer.discount}% +{" "}
                                        {amdOffer.ssd}GB SSD
                                      </p>
                                    )}
                                  </>
                                ) : undefined,
                              }
                            : undefined
                        }
                      />
                    );
                  })}
                </MobilePricingSlider>
              </>
            )}
          </section>
        );
      })}
    </section>
  );
}
