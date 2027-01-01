"use client";

import { memo, useId, useState, type ReactNode } from "react";
import { popularPlanIndex, vpsLines } from "@/data/thue-vps";
import {
  cycleDiscount,
  cyclesOf,
  formatPrice,
  lowestPrice,
  planOffer,
  planTitle,
  plansAt,
  type VpsLocation,
  type VpsPlan,
} from "@/lib/vps-plan-price";
import { RegisterLink } from "./register-link";
import { defaultView, useSelection } from "./selection";
import styles from "./pricing.module.css";
import shared from "./shared.module.css";

const locations: { key: VpsLocation; label: string }[] = [
  { key: "hcm", label: "TP.HCM" },
  { key: "hn", label: "Hà Nội" },
];
const visibleCount = 4;

function PlanPrice({ plan, months }: { plan: VpsPlan; months: number }) {
  const offer = planOffer(plan, months);
  if (!offer) return <strong className={styles.amount}>Liên hệ</strong>;
  return (
    <>
      <strong className={styles.amount}>{formatPrice(offer.perMonth)}</strong>
      <span className={styles.unit}>/tháng</span>
    </>
  );
}

function PlanTotal({ plan, months }: { plan: VpsPlan; months: number }) {
  const offer = planOffer(plan, months);
  if (!offer) return `Gói này không bán chu kỳ ${months} tháng`;
  if (months === 1) return "Thanh toán từng tháng";
  return `Trả ${formatPrice(offer.total)} cho ${months} tháng`;
}

function PlanCard({
  plan,
  lineName,
  months,
  popular,
}: {
  plan: VpsPlan;
  lineName: string;
  months: number;
  popular: boolean;
}) {
  const offer = planOffer(plan, months);
  const specs = [
    { label: `Ổ ${plan.diskType}`, value: plan.disk && `${plan.disk} GB` },
    { label: "Băng thông", value: plan.bandwidth },
    { label: "Cổng mạng", value: plan.port },
  ];
  return (
    <article
      className={`${styles.plan} ${popular ? `${styles.popular} dark` : ""}`}
      data-pid={plan.pid}
    >
      {popular && <span className={styles.tag}>Gói phổ biến</span>}
      <h3>{planTitle(plan)}</h3>
      <p className={styles.line}>{lineName}</p>
      <p className={styles.price}>
        <PlanPrice plan={plan} months={months} />
      </p>
      <p className={styles.total}>
        <PlanTotal plan={plan} months={months} />
        {!!offer?.saving && <b>Rẻ hơn {formatPrice(offer.saving)}</b>}
      </p>
      <RegisterLink
        href={offer?.href}
        soldOut={plan.soldOut}
        label={`${lineName} ${planTitle(plan)}, ${months} tháng`}
        plan={`${lineName} ${planTitle(plan)}`}
        months={months}
        className={popular ? shared.accentButton : shared.outlineButton}
      />
      <dl className={styles.specs}>
        {specs.map(
          ({ label, value }) =>
            value && (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ),
        )}
      </dl>
    </article>
  );
}

function PlanRow({
  plan,
  lineName,
  months,
}: {
  plan: VpsPlan;
  lineName: string;
  months: number;
}) {
  return (
    <li className={styles.row} data-pid={plan.pid}>
      <h3>{planTitle(plan)}</h3>
      <p className={styles.rowSpecs}>
        {plan.disk} GB {plan.diskType}
        {plan.bandwidth &&
          `, băng thông ${plan.bandwidth.replace("Không", "không")}`}
      </p>
      <p className={styles.rowPrice}>
        <PlanPrice plan={plan} months={months} />
        <small>
          <PlanTotal plan={plan} months={months} />
        </small>
      </p>
      <RegisterLink
        href={planOffer(plan, months)?.href}
        soldOut={plan.soldOut}
        label={`${lineName} ${planTitle(plan)}, ${months} tháng`}
        plan={`${lineName} ${planTitle(plan)}`}
        months={months}
        className={shared.outlineButton}
      />
    </li>
  );
}

/**
 * Plans of one line. Every line is in the HTML so that its prices can be read
 * without a click; only the chosen one is shown.
 */
const LinePlans = memo(function LinePlans({
  name,
  plans,
  location,
  months,
  active,
  expanded,
  setExpanded,
}: {
  name: string;
  plans: VpsPlan[];
  location: VpsLocation;
  months: number;
  active: boolean;
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
}) {
  const moreId = useId();
  const visible = plansAt(plans, location);
  const more = visible.slice(visibleCount);
  const lineName = location === "hn" ? `${name}, Hà Nội` : name;
  return (
    <div hidden={!active} data-line-plans>
      <div className={styles.plans}>
        {visible.slice(0, visibleCount).map((plan, index) => (
          <PlanCard
            key={plan.pid}
            plan={plan}
            lineName={lineName}
            months={months}
            popular={index === popularPlanIndex}
          />
        ))}
      </div>
      {more.length > 0 && (
        <>
          <ul id={moreId} className={styles.more} hidden={!expanded}>
            {more.map((plan) => (
              <PlanRow
                key={plan.pid}
                plan={plan}
                lineName={lineName}
                months={months}
              />
            ))}
          </ul>
          <div className={styles.center}>
            <button
              type="button"
              className={styles.toggle}
              aria-expanded={expanded}
              aria-controls={moreId}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded
                ? "Thu gọn"
                : `Xem cấu hình lớn hơn, từ ${more[0].cpu} vCPU`}
            </button>
          </div>
        </>
      )}
    </div>
  );
});

/** `children` is the server-rendered content below the plans. */
export function Pricing({
  links,
  children,
}: {
  links: ReactNode;
  children: ReactNode;
}) {
  const {
    plans,
    choice,
    visible,
    pending,
    retry,
    pickLine,
    pickLocation,
    pickMonths,
  } = useSelection();
  const [expanded, setExpanded] = useState(false);
  const linePlans = plans[choice.line];

  return (
    <section
      id="pricing"
      className={styles.section}
      aria-labelledby="pricing-title"
    >
      <div className={shared.wrap}>
        <h2 id="pricing-title" className={shared.title}>
          Bảng giá <span>thuê VPS</span>
        </h2>
        <div className={styles.lines} role="group" aria-label="Chọn dòng VPS">
          {vpsLines.map((item) => {
            const from = plans[item.key] && lowestPrice(plans[item.key]!);
            return (
              <button
                key={item.key}
                type="button"
                data-line={item.key}
                aria-pressed={item.key === choice.line}
                onClick={() => pickLine(item.key)}
              >
                <strong>{item.name}</strong>
                <span className={styles.fit}>{item.fit}</span>
                <span className={styles.from}>
                  {from ? `Từ ${formatPrice(from)}/tháng` : "Liên hệ"}
                </span>
              </button>
            );
          })}
        </div>

        {linePlans ? (
          <>
            {plansAt(linePlans, "hn").length > 0 && (
              <div className={styles.switchRow}>
                <div
                  className={`${styles.switch} ${styles.locations}`}
                  role="group"
                  aria-label="Vị trí máy chủ"
                >
                  {locations.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      data-location={item.key}
                      aria-pressed={item.key === choice.location}
                      onClick={() => pickLocation(item.key)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className={styles.switchRow}>
              <div
                className={`${styles.switch} ${styles.cycles}`}
                role="group"
                aria-label="Chu kỳ thanh toán"
              >
                {cyclesOf(visible).map(({ months }) => {
                  const discount = cycleDiscount(visible, months);
                  return (
                    <button
                      key={months}
                      type="button"
                      data-months={months}
                      aria-pressed={months === choice.months}
                      onClick={() => pickMonths(months)}
                    >
                      {months} tháng {discount > 0 && <b>−{discount}%</b>}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className={styles.unavailable} role="status">
            <p>Chưa tải được bảng giá. Vui lòng thử lại hoặc liên hệ tư vấn.</p>
            <button
              type="button"
              className={styles.toggle}
              disabled={pending !== null}
              onClick={() => retry(choice.line)}
            >
              {pending === choice.line ? "Đang tải…" : "Thử lại"}
            </button>
          </div>
        )}
        {vpsLines.map(({ key, name }) => {
          const active = key === choice.line;
          const view = active ? choice : defaultView(key, plans);
          return (
            plans[key] && (
              <LinePlans
                key={key}
                name={name}
                plans={plans[key]}
                location={view.location}
                months={view.months}
                active={active}
                expanded={expanded}
                setExpanded={setExpanded}
              />
            )
          );
        })}
        {links}
        {children}
      </div>
    </section>
  );
}
