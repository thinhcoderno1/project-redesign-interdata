import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import {
  ClickTracking,
  type ContactChannel,
} from "@/components/thue-vps/click-tracking";
import { Faq } from "@/components/thue-vps/faq";
import { Proof } from "@/components/thue-vps/proof";
import { contactDetails } from "@/data/contact";
import { links } from "@/data/content";
import {
  commitments,
  includedFeatures,
  preinstalled,
  type VpsPlansByLine,
} from "@/data/thue-vps";
import {
  amdCpuFacts,
  amdCpuSources,
  amdReviewOrder,
  amdSteps,
} from "@/data/vps-amd";
import { amdFaq } from "@/data/vps-amd-faq";
import { AmdComparison } from "./amd-comparison";
import { AmdPricing } from "./amd-pricing";
import { AmdLowestPrice, AmdSelectionProvider } from "./amd-selection";
import { AmdStickyBar } from "./amd-sticky-bar";
import { Configurator } from "./configurator";
import { ContactGuard } from "./contact-guard";
import { Needs } from "./needs";
import pricing from "@/components/thue-vps/pricing.module.css";
import shared from "@/components/thue-vps/shared.module.css";
import styles from "./amd-page.module.css";

const contacts: Record<string, ContactChannel> = {
  [links.trial]: "trial",
  [contactDetails.zalo]: "zalo",
  [contactDetails.hotlineHref]: "phone",
};

function Hero() {
  return (
    <>
      <section className={`${styles.hero} dark`} aria-labelledby="amd-title">
        <div className={shared.wrap}>
          <nav className={styles.breadcrumb} aria-label="Đường dẫn trang">
            <Link href="/">Trang chủ</Link>
            <span aria-hidden="true"> / </span>
            <Link href={links.vps}>Thuê VPS</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">VPS AMD</span>
          </nav>
          <h1 id="amd-title">
            VPS AMD EPYC{" "}
            <span>
              <AmdLowestPrice before="từ " after="/tháng" />
            </span>
          </h1>
          <p className={styles.lead}>
            CPU máy chủ AMD EPYC Gen 2/3, ổ NVMe Gen 4, cổng mạng 1&nbsp;Gbps và
            toàn quyền root. Có máy sau 1–3 phút, đặt tại Việt Nam.
          </p>
          <div className={styles.actions}>
            <a href="#bang-gia" className={shared.primaryButton}>
              Xem bảng giá
            </a>
            <a href={links.trial} className={styles.trial}>
              Dùng thử 5 ngày miễn phí
            </a>
          </div>
        </div>
      </section>
      <div className={`${shared.wrap} ${styles.overlap}`}>
        <ContactGuard>
          <Configurator />
        </ContactGuard>
        <ul className={styles.commitments}>
          {commitments.map((item) => (
            <li key={item.label}>
              <strong>{item.value}</strong>
              {item.label === "SLA uptime" ? (
                <Link href={links.sla}>
                  {item.label}
                  <span className="sr-only">
                    , xem cam kết chất lượng dịch vụ
                  </span>
                </Link>
              ) : (
                <span>{item.label}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function CpuSection() {
  return (
    <section
      className={`${styles.cpu} dark`}
      aria-labelledby="amd-hardware-title"
    >
      <div className={shared.wrap}>
        <h2 id="amd-hardware-title" className={shared.title}>
          Bên trong VPS AMD là <span>CPU AMD EPYC Gen 2/3</span>
        </h2>
        <p className={styles.cpuLead}>
          EPYC là dòng CPU AMD làm riêng cho máy chủ: nhiều nhân, bộ nhớ đệm
          lớn, chạy liên tục ngày đêm.
        </p>
        <ul className={styles.facts}>
          {amdCpuFacts.map((fact) => (
            <li key={fact.value}>
              <strong>{fact.value}</strong>
              <b>{fact.label}</b>
              <p>{fact.text}</p>
            </li>
          ))}
        </ul>
        <p className={styles.cpuNote}>
          Số nhân, bộ nhớ đệm và số làn PCIe là thông số của CPU vật lý, mức cao
          nhất tùy mẫu EPYC. VPS của bạn nhận đúng số vCPU ghi trong gói. Tài
          liệu AMD:{" "}
          {amdCpuSources.map((source, index) => (
            <span key={source.href}>
              {index > 0 && ", "}
              <a href={source.href} target="_blank" rel="noopener noreferrer">
                {source.name}
              </a>
            </span>
          ))}
          .
        </p>
      </div>
    </section>
  );
}

function Steps() {
  return (
    <section className={shared.section} aria-labelledby="amd-steps-title">
      <div className={shared.wrap}>
        <h2 id="amd-steps-title" className={shared.title}>
          Từ đăng ký đến lúc chạy: <span className={styles.keep}>3 bước</span>
        </h2>
        <ol className={styles.steps}>
          {amdSteps.map((step, index) => (
            <li key={step.title}>
              <span>Bước {index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className={styles.preinstalled}>
          <h3>Cài sẵn khi tạo máy, chỉ cần một cú bấm</h3>
          <ul>
            {preinstalled.map((item) => (
              <li key={item.name}>
                <span>
                  <Image
                    src={item.logo}
                    alt=""
                    width={84}
                    height={84}
                    sizes="42px"
                  />
                </span>
                {item.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function AmdPage({ plans }: { plans: VpsPlansByLine }) {
  return (
    <main id="noi-dung" className={shared.page}>
      <AmdSelectionProvider plans={plans.amd}>
        <Hero />
        <AmdPricing>
          <div className={`${pricing.included} ${styles.included}`}>
            <h3>Gói nào cũng có, không tính thêm tiền</h3>
            <ul>
              {includedFeatures.map((feature) => (
                <li key={feature}>
                  <Check size={20} strokeWidth={2.6} aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </AmdPricing>
        <CpuSection />
        <section className={shared.section} aria-labelledby="amd-needs-title">
          <div className={shared.wrap}>
            <div className={styles.needsHeading}>
              <h2 id="amd-needs-title" className={shared.title}>
                Bạn chạy gì, <span>lấy gói đó</span>
              </h2>
              <a
                href={contactDetails.zalo}
                target="_blank"
                rel="noopener noreferrer"
                className={shared.textLink}
              >
                Cần GPU hoặc phần mềm riêng? Hỏi kỹ thuật
              </a>
            </div>
            <Needs />
          </div>
        </section>
        <AmdComparison plans={plans} />
        <Steps />
        <Proof order={amdReviewOrder} partners={false} />
        <Faq
          faqs={{ shown: amdFaq, more: [] }}
          title="Hỏi trước khi thuê VPS AMD"
        />
        <section
          className={`${shared.wrap} ${shared.closing}`}
          aria-labelledby="amd-cta-title"
        >
          <div className="dark">
            <div>
              <h2 id="amd-cta-title">Có VPS AMD riêng sau vài phút nữa</h2>
              <p>
                <AmdLowestPrice
                  before="Từ "
                  after="/tháng, thử trước 5 ngày miễn phí."
                  fallback="Thử trước 5 ngày miễn phí."
                />
              </p>
            </div>
            <a href="#bang-gia" className={shared.accentButton}>
              Chọn gói VPS AMD
            </a>
          </div>
        </section>
        <AmdStickyBar />
        <ClickTracking contacts={contacts} />
      </AmdSelectionProvider>
    </main>
  );
}
