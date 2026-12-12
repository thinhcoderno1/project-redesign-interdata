"use client";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CodeXml,
  Cpu,
  Gift,
  HardDrive,
  Info,
  Layers,
  Server,
  Zap,
} from "lucide-react";
import flashStyles from "@/components/black-friday/flash-sale-offers.module.css";
import blackFridayStyles from "@/components/black-friday/black-friday.module.css";
import { links } from "@/data/content";
import { canhMeSaleSlots } from "@/data/canh-me-flash-sale";
import theme from "./canh-me-theme.module.css";
import { CanhMeFlashSaleCountdown } from "./flash-sale-countdown";
import { CanhMeCoupon, useCanhMeSaleOffers } from "./flash-sale-release";
import styles from "./flash-sale.module.css";

const fixedPricePlans = [
  {
    id: "amd",
    name: "VPS AMD",
    icon: Cpu,
    checkoutHref: "https://support.interdata.vn/index.php?rp=/store/amd-g3-vps",
  },
  {
    id: "platinum",
    name: "VPS PLATINUM",
    icon: Server,
    checkoutHref:
      "https://support.interdata.vn/index.php?rp=/store/vps-platinum-viettel-hcm",
  },
  {
    id: "gold",
    name: "VPS GOLD",
    icon: HardDrive,
    checkoutHref: "https://support.interdata.vn/index.php?rp=/store/vps-gold",
  },
  {
    id: "vibe",
    name: "VPS VIBE CODING",
    icon: CodeXml,
    checkoutHref:
      "https://support.interdata.vn/index.php?rp=/store/vps-vibe-coding-2026",
  },
] as const;
const discounts = [
  { percent: 68, cycle: "2 năm" },
  { percent: 60, cycle: "1 năm" },
] as const;

const conditions = [
  "Mã giảm ONETIME. Ưu tiên khách hàng thanh toán nhanh và sớm nhất.",
  "Mã giảm giá không có khoảng trống. Khuyến nghị khách hàng nhập thủ công.",
  "Các hóa đơn không được thanh toán sau 15 phút kể từ khi khởi tạo sẽ bị xóa.",
  "Chương trình không áp dụng cho thanh toán qua tài khoản credit tại InterData.",
  "Dung lượng cộng thêm sẽ được đối soát và xử lý trước 22h00 cùng ngày.",
  "Trong mọi trường hợp, quyết định của InterData là quyết định cuối cùng.",
];

export function CanhMeFlashSale({
  amdPricingHref,
}: {
  amdPricingHref: string;
}) {
  const { offers, fixedPrice, status } = useCanhMeSaleOffers();
  const ended = status === "ended";

  return (
    <section
      id="flash-sale"
      className={`${flashStyles.section} ${blackFridayStyles.flashSalePalette} ${styles.section}`}
      aria-labelledby="canhme-flash-sale-title"
    >
      <div className={theme.flashSaleContent}>
        <header className={`${flashStyles.hero} ${styles.hero}`}>
          <Zap
            className={flashStyles.heroBolt}
            strokeWidth={0.25}
            aria-hidden="true"
          />
          <div className={`${flashStyles.intro} ${styles.intro}`}>
            <p className={flashStyles.eyebrow}>
              <Zap size={15} aria-hidden="true" /> Canh Me 12.12
            </p>
            <h2 id="canhme-flash-sale-title">
              Flash <span>Sale</span>
            </h2>
            <p className={flashStyles.event}>
              <CalendarDays size={17} aria-hidden="true" />
              <span>
                <time dateTime={canhMeSaleSlots[0].startsAt}>
                  {canhMeSaleSlots[0].label}
                </time>
                {" và "}
                <time dateTime={canhMeSaleSlots[1].startsAt}>
                  {canhMeSaleSlots[1].label}
                </time>
                {" · Ngày 12/12/2026"}
              </span>
            </p>
          </div>
          <CanhMeFlashSaleCountdown />
        </header>

        <section
          className={flashStyles.group}
          aria-labelledby="canhme-12k-title"
        >
          <div className={flashStyles.groupHeading}>
            <span className={flashStyles.groupIcon}>
              <Gift size={18} aria-hidden="true" />
            </span>
            <h3 id="canhme-12k-title">VPS ĐỒNG GIÁ 12K</h3>
          </div>
          <div className={styles.fixedPriceGrid}>
            {fixedPricePlans.map(({ id, name, icon: Icon, checkoutHref }) => (
              <article
                className={`${flashStyles.giftTicket} ${styles.fixedPriceOffer}`}
                key={id}
              >
                <div className={`${flashStyles.freeInfo} ${styles.offerInfo}`}>
                  <span
                    className={`${flashStyles.freeIcon} ${styles.offerIcon}`}
                  >
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <h4>{name}</h4>
                </div>
                <p className={`${flashStyles.freePrice} ${styles.offerPrice}`}>
                  12<span>K</span>
                </p>
                <ul className={styles.offerDetails}>
                  <li>
                    {fixedPrice?.plans[id].specs ??
                      "?? vCPU - ?? GB RAM - ?? GB SSD"}
                  </li>
                  <li>Chu kỳ {fixedPrice?.cycleMonths ?? "??"} tháng</li>
                </ul>
                <div className={styles.offerEnd}>
                  <CanhMeCoupon
                    className={styles.offerCode}
                    code={fixedPrice?.plans[id].code}
                    label={`${name} 12K`}
                    ended={ended}
                    soldOut={fixedPrice?.soldOut}
                  />
                  <a
                    className={flashStyles.register}
                    href={checkoutHref}
                    rel="nofollow"
                    aria-label={`Đăng ký ${name}`}
                  >
                    Đăng ký <ArrowRight size={16} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          className={`${flashStyles.giftTicket} ${styles.stack}`}
          aria-labelledby="canhme-stack-title"
        >
          <div className={styles.stackBody}>
            <div className={styles.stackIntro}>
              <span className={`${flashStyles.freeIcon} ${styles.stackIcon}`}>
                <Layers size={22} aria-hidden="true" />
              </span>
              <div>
                <h3 id="canhme-stack-title">DEAL CHỒNG DEAL</h3>
                <p className={styles.stackPlan}>VPS AMD HYPER SPEED</p>
              </div>
            </div>
            <div className={styles.stackBenefits}>
              <p>
                TIẾT KIỆM ĐẾN <strong>80%</strong>
              </p>
              <p>
                NHẬN THÊM ĐẾN <strong>50GB SSD</strong>
              </p>
            </div>
          </div>
          <div className={`${styles.offerEnd} ${styles.stackEnd}`}>
            <a
              className={`${flashStyles.register} ${styles.stackLink}`}
              href={amdPricingHref}
            >
              Xem bảng giá <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section
          className={flashStyles.group}
          aria-labelledby="canhme-vps-sale-title"
        >
          <div className={flashStyles.groupHeading}>
            <span className={flashStyles.groupIcon}>
              <Server size={18} aria-hidden="true" />
            </span>
            <h3 id="canhme-vps-sale-title">Flash Sale VPS Giảm Đến 68%</h3>
          </div>
          <div className={`${flashStyles.grid} ${styles.discountGrid}`}>
            {discounts.map(({ percent, cycle }) => (
              <article
                className={flashStyles.ticket}
                data-service="vps"
                key={percent}
              >
                <div className={flashStyles.ticketBody}>
                  <h4 className={`${flashStyles.discount} ${styles.discount}`}>
                    Giảm <strong>{percent}%</strong>
                  </h4>
                  <p className={flashStyles.cycle}>Chu kỳ {cycle}</p>
                  {offers?.vps?.[percent] && (
                    <p className={styles.discountNote}>
                      (*) Không áp dụng chung / cộng dồn với các khuyến mãi
                      khác.
                    </p>
                  )}
                </div>
                <div
                  className={`${flashStyles.ticketEnd} ${styles.discountActions}`}
                >
                  <a className={flashStyles.register} href={links.vps}>
                    XEM PLANS VPS <ArrowRight size={16} aria-hidden="true" />
                  </a>
                  <CanhMeCoupon
                    code={offers?.vps?.[percent]}
                    label={`VPS đại trà giảm ${percent}%`}
                    ended={ended}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        <details className={flashStyles.flashTerms} open>
          <summary>
            <Info size={18} aria-hidden="true" /> Điều kiện áp dụng
          </summary>
          <ul>
            {conditions.map((condition) => (
              <li key={condition}>{condition}</li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
