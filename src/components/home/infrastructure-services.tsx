import Image from "next/image";
import { Check } from "lucide-react";
import { Suspense } from "react";
import {
  homeServiceGroups,
  serviceAdviceHref,
  type HomeService,
  type HomeServiceGroup,
} from "@/data/home-services";
import { Icon } from "@/components/ui/icon";
import { formatVnd } from "@/data/vps-pricing";
import { settleWithin } from "@/lib/home-promotion-pricing";
import {
  getHomeServicePrices,
  type HomeServicePrices,
  type ServicePlan,
  type ServicePricing,
} from "@/lib/home-services-pricing";
import { ServicesExplorer } from "./services-explorer";
import styles from "./infrastructure-services.module.css";

/** Long enough to use prices in memory, too short to hold back the page. */
const knownPriceWait = 100;

const artwork = (id: string) => `/images/services-3d/${id}.webp`;

function TabLabel({
  group,
  prices,
}: {
  group: HomeServiceGroup;
  prices: HomeServicePrices;
}) {
  const monthly = group.services.flatMap(
    ({ id }) => prices[id].monthlyFrom ?? [],
  );
  const detail = [
    monthly.length && `Từ ${formatVnd(Math.min(...monthly))}/tháng`,
    group.detail,
  ].filter(Boolean);
  return (
    <>
      <span className={styles.tabName}>{group.name}</span>
      <span className={styles.tabShortName}>{group.shortName}</span>
      {detail.length > 0 && (
        <span className={styles.tabDetail}>{detail.join(", ")}</span>
      )}
    </>
  );
}

function Summary({
  service,
  from,
  few,
}: {
  service: HomeService;
  from: ServicePricing["from"];
  few: boolean;
}) {
  return (
    <>
      <span className={styles.thumbnail}>
        <Image
          src={artwork(service.id)}
          alt=""
          fill
          sizes={few ? "(min-width: 1024px) 440px, 66px" : "84px"}
        />
      </span>
      <span className={styles.summaryText}>
        <span className={styles.serviceName}>{service.name}</span>
        <span className={styles.short}>{service.short}</span>
      </span>
      {from && (
        <span className={styles.from}>
          <span className={styles.fromPrice}>
            <span className="sr-only">Giá từ </span>
            {from.price}
          </span>
          <span className={styles.meta}>/tháng</span>
          {from.term && <span className={styles.term}>{from.term}</span>}
        </span>
      )}
    </>
  );
}

function Plan({ plan }: { plan: ServicePlan }) {
  return (
    <li className={styles.plan} data-plan={plan.id}>
      <div className={styles.planText}>
        <span className={styles.spec}>
          <span>{plan.spec}</span>
          {plan.highlighted && <span className={styles.tag}>Gợi ý</span>}
        </span>
        <span className={styles.more}>{plan.more}</span>
      </div>
      <div className={styles.planPrice}>
        <strong>{plan.price}</strong>
        <span className={styles.meta}>/tháng</span>
        {plan.term && <span className={styles.term}>{plan.term}</span>}
      </div>
      {plan.order ? (
        <a
          className={styles.order}
          href={plan.order.href}
          rel={plan.order.href.startsWith("/") ? undefined : "nofollow"}
          aria-label={plan.order.label}
          data-highlighted={plan.highlighted || undefined}
        >
          {plan.order.text}
        </a>
      ) : (
        <span className={styles.soldOut}>Tạm hết</span>
      )}
    </li>
  );
}

function Detail({
  service,
  pricing: { plans, note },
}: {
  service: HomeService;
  pricing: ServicePricing;
}) {
  return (
    <>
      <div className={styles.intro}>
        <div className={styles.introText}>
          <h3>{service.name}</h3>
          <p>{service.description}</p>
          <ul className={styles.facts}>
            {service.facts.map((fact) => (
              <li key={fact}>
                <Check size={18} strokeWidth={2.4} aria-hidden="true" />
                {fact}
              </li>
            ))}
          </ul>
        </div>
        <Image
          className={styles.artwork}
          src={artwork(service.id)}
          alt=""
          width={900}
          height={600}
          sizes="330px"
        />
      </div>
      {plans.length > 0 ? (
        <ul className={styles.plans} aria-label={`Các gói ${service.name}`}>
          {plans.map((plan) => (
            <Plan key={plan.id} plan={plan} />
          ))}
        </ul>
      ) : (
        <a
          className={styles.priceList}
          href={service.href}
          aria-label={`Xem bảng giá ${service.name}`}
        >
          Xem bảng giá
        </a>
      )}
      <div className={styles.footer}>
        <a className={styles.link} href={service.href} data-service-link>
          {service.allPlans}
        </a>
        {service.noteHref ? (
          <a className={styles.link} href={service.noteHref}>
            {note}
          </a>
        ) : (
          <span className={styles.note}>{note}</span>
        )}
      </div>
    </>
  );
}

function Explorer({ prices }: { prices: HomeServicePrices }) {
  return (
    <ServicesExplorer
      groups={homeServiceGroups.map((group) => ({
        id: group.id,
        label: <TabLabel group={group} prices={prices} />,
        footer: group.all && (
          <a className={styles.allServices} href={group.all.href}>
            {group.all.label}
          </a>
        ),
        services: group.services.map((service) => ({
          id: service.id,
          summary: (
            <Summary
              service={service}
              from={prices[service.id].from}
              few={group.services.length < 3}
            />
          ),
          detail: <Detail service={service} pricing={prices[service.id]} />,
        })),
      }))}
    />
  );
}

async function StreamedExplorer({
  prices,
}: {
  prices: Promise<HomeServicePrices>;
}) {
  return <Explorer prices={await prices} />;
}

/** Only a visit that finds no recent prices streams this part in later. */
async function ExplorerWithPrices() {
  const pending = getHomeServicePrices();
  const prices = await settleWithin(pending, knownPriceWait);
  if (prices) return <Explorer prices={prices} />;
  return (
    <Suspense
      fallback={
        <div className={`${styles.frame} ${styles.loading}`}>
          <p>Đang tải bảng giá…</p>
        </div>
      }
    >
      <StreamedExplorer prices={pending} />
    </Suspense>
  );
}

export function InfrastructureServices() {
  return (
    <section
      id="dich-vu"
      className={styles.catalog}
      aria-label="Dịch vụ hạ tầng"
    >
      <div className="container">
        <header className={styles.header}>
          <div>
            <span className="eyebrow">
              <Icon name="server" />
              VPS · CLOUD · MÁY CHỦ RIÊNG
            </span>
            <h2>Dịch vụ hạ tầng</h2>
            <p>Chọn loại máy chủ, xem giá từng gói rồi đăng ký ngay tại đây.</p>
          </div>
          <a
            className={styles.link}
            href={serviceAdviceHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Chưa biết chọn gì? Hỏi kỹ thuật viên
          </a>
        </header>
        <ExplorerWithPrices />
      </div>
    </section>
  );
}
