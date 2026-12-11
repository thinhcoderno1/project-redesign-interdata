import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CodeXml,
  Cpu,
  Gift,
  HardDrive,
  Layers,
  LockKeyhole,
  Server,
  Zap,
} from "lucide-react";
import flashStyles from "@/components/black-friday/flash-sale-offers.module.css";
import blackFridayStyles from "@/components/black-friday/black-friday.module.css";
import { links } from "@/data/content";
import {
  flashSale1212SecondStartsAt,
  flashSale1212StartsAt,
} from "@/data/promotions";
import theme from "./canh-me-theme.module.css";
import { CanhMeFlashSaleCountdown } from "./flash-sale-countdown";
import styles from "./flash-sale.module.css";

const saleSlots = [
  { label: "11h", startsAt: flashSale1212StartsAt },
  { label: "15h", startsAt: flashSale1212SecondStartsAt },
];

const fixedPricePlans = [
  {
    name: "VPS AMD",
    icon: Cpu,
    checkoutHref: "https://support.interdata.vn/index.php?rp=/store/amd-g3-vps",
  },
  {
    name: "VPS PLATINUM",
    icon: Server,
    checkoutHref:
      "https://support.interdata.vn/index.php?rp=/store/vps-platinum-viettel-hcm",
  },
  {
    name: "VPS GOLD",
    icon: HardDrive,
    checkoutHref: "https://support.interdata.vn/index.php?rp=/store/vps-gold",
  },
  {
    name: "VPS VIBE CODING",
    icon: CodeXml,
    checkoutHref:
      "https://support.interdata.vn/index.php?rp=/store/vps-vibe-coding-2026",
  },
];
const discounts = [
  { percent: 68, cycle: "2 năm" },
  { percent: 60, cycle: "1 năm" },
];

function CouponPlaceholder({ className = "" }: { className?: string }) {
  return (
    <div className={`${flashStyles.locked} ${className}`}>
      <LockKeyhole size={14} aria-hidden="true" />
      Đang cập nhật
    </div>
  );
}

export function CanhMeFlashSale({
  amdPricingHref,
}: {
  amdPricingHref: string;
}) {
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
                <time dateTime={saleSlots[0].startsAt}>
                  {saleSlots[0].label}
                </time>
                {" và "}
                <time dateTime={saleSlots[1].startsAt}>
                  {saleSlots[1].label}
                </time>
                {" · Ngày 12/12/2026"}
              </span>
            </p>
          </div>
          <CanhMeFlashSaleCountdown slots={saleSlots} />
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
            {fixedPricePlans.map(({ name, icon: Icon, checkoutHref }) => (
              <article
                className={`${flashStyles.giftTicket} ${styles.fixedPriceOffer}`}
                key={name}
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
                <div className={styles.offerEnd}>
                  <CouponPlaceholder className={styles.offerCode} />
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
                </div>
                <div
                  className={`${flashStyles.ticketEnd} ${styles.discountActions}`}
                >
                  <a className={flashStyles.register} href={links.vps}>
                    XEM PLANS VPS <ArrowRight size={16} aria-hidden="true" />
                  </a>
                  <CouponPlaceholder />
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
