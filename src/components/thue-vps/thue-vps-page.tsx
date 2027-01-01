import Link from "next/link";
import { Check } from "lucide-react";
import {
  includedFeatures,
  otherVpsServices,
  type VpsPlansByLine,
} from "@/data/thue-vps";
import type { VpsFaqs } from "@/data/thue-vps-faq";
import { contactDetails } from "@/data/contact";
import { links } from "@/data/content";
import { ClickTracking, type ContactChannel } from "./click-tracking";
import { Comparison } from "./comparison";
import { Faq } from "./faq";
import { Hero } from "./hero";
import { LowestPrice } from "./lowest-price";
import { Migration } from "./migration";
import { PriceTable } from "./price-table";
import { Pricing } from "./pricing";
import { Proof } from "./proof";
import { SelectionProvider } from "./selection";
import { SizingGuide } from "./sizing-guide";
import { StickyBar } from "./sticky-bar";
import pricing from "./pricing.module.css";
import shared from "./shared.module.css";

const contacts: Record<string, ContactChannel> = {
  [links.trial]: "trial",
  [contactDetails.zalo]: "zalo",
  [contactDetails.hotlineHref]: "phone",
};

export function ThueVpsPage({
  plans,
  faqs,
}: {
  plans: VpsPlansByLine;
  faqs: VpsFaqs;
}) {
  return (
    <main id="noi-dung" className={shared.page}>
      <SelectionProvider plans={plans}>
        <Hero />
        <Pricing
          priceTable={<PriceTable plans={plans} />}
          links={
            <p className={pricing.others}>
              Dịch vụ VPS khác:{" "}
              {otherVpsServices.map((service) => (
                <Link key={service.href} href={service.href}>
                  {service.name}
                </Link>
              ))}
            </p>
          }
        >
          <div className={pricing.included}>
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
        </Pricing>
        <Comparison plans={plans} />
        <SizingGuide plans={plans} />
        <Migration />
        <Proof />
        <Faq faqs={faqs} />
        <section
          className={`${shared.wrap} ${shared.closing}`}
          aria-labelledby="vps-cta-title"
        >
          <div className="dark">
            <div>
              <h2 id="vps-cta-title">Có VPS riêng sau vài phút nữa</h2>
              <p>
                <LowestPrice
                  before="Từ "
                  after="/tháng, thử trước 5 ngày miễn phí."
                  fallback="Thử trước 5 ngày miễn phí."
                />
              </p>
            </div>
            <a href="#pricing" className={shared.accentButton}>
              Chọn gói VPS
            </a>
          </div>
        </section>
        <StickyBar />
        <ClickTracking contacts={contacts} />
      </SelectionProvider>
    </main>
  );
}
