"use client";

import type { ReactNode } from "react";
import {
  formatPrice,
  planOffer,
  planTitle,
  type VpsPlan,
} from "@/lib/vps-plan-price";
import { AmdRegisterLink, CycleSwitch, PriceUnavailable } from "./amd-controls";
import { billing, fitOf, useAmdSelection } from "./amd-selection";
import table from "@/components/thue-vps/pricing.module.css";
import shared from "@/components/thue-vps/shared.module.css";
import styles from "./amd-pricing.module.css";

const range = (values: (number | null)[], unit: string) => {
  const known = values.filter((value) => value !== null);
  const [low, high] = [Math.min(...known), Math.max(...known)];
  return `${low === high ? low : `${low}–${high}`} ${unit}`;
};

function PlanCard({ plan }: { plan: VpsPlan }) {
  const { months, popular, selected, picked } = useAmdSelection();
  const isPopular = plan === popular;
  const isPicked = picked && plan === selected && !isPopular;
  const offer = planOffer(plan, months);
  const { total, saving } = billing(plan, months);
  const specs = [
    { label: `Ổ ${plan.diskType}`, value: plan.disk && `${plan.disk} GB` },
    { label: "Băng thông", value: plan.bandwidth },
    { label: "Cổng mạng", value: plan.port },
  ];
  return (
    <article
      className={`${table.plan} ${styles.plan} ${isPopular ? `${table.popular} dark` : ""} ${isPicked ? styles.picked : ""}`}
      data-pid={plan.pid}
    >
      {(isPopular || isPicked) && (
        <span className={table.tag}>
          {isPopular ? "Gói phổ biến" : "Bạn đang chọn"}
        </span>
      )}
      <h3>{planTitle(plan)}</h3>
      <p className={`${table.line} ${styles.fit}`}>{fitOf(plan)}</p>
      <p className={table.price}>
        <strong className={table.amount}>
          {offer ? formatPrice(offer.perMonth) : "Liên hệ"}
        </strong>
        {offer && <span className={table.unit}>/tháng</span>}
      </p>
      <p className={table.total}>
        {total}
        {saving && <b>{saving}</b>}
      </p>
      <AmdRegisterLink
        plan={plan}
        source="pricing"
        className={
          isPopular || isPicked ? shared.accentButton : shared.outlineButton
        }
      />
      <dl className={table.specs}>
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

/** `children` is the server-rendered content below the plans. */
export function AmdPricing({ children }: { children: ReactNode }) {
  const { plans, groups, group, months, pickGroup } = useAmdSelection();
  const from = (list: VpsPlan[]) => {
    const prices = list.flatMap((plan) =>
      plan.soldOut ? [] : (planOffer(plan, months)?.perMonth ?? []),
    );
    return prices.length ? formatPrice(Math.min(...prices)) : null;
  };
  return (
    <section
      id="bang-gia"
      className={styles.section}
      aria-labelledby="pricing-title"
    >
      <div className={shared.wrap}>
        <h2 id="pricing-title" className={shared.title}>
          Bảng giá <span>VPS AMD</span>
        </h2>
        {plans.length ? (
          <>
            <div
              className={styles.groups}
              role="group"
              aria-label="Chọn nhóm gói"
            >
              {groups.map((item, index) => {
                if (!item.plans.length) return null;
                const price = from(item.plans);
                return (
                  <button
                    key={item.name}
                    type="button"
                    aria-pressed={index === group}
                    onClick={() => pickGroup(index)}
                  >
                    <strong>{item.name}</strong>
                    <span className={styles.range}>
                      {range(
                        item.plans.map((plan) => plan.cpu),
                        "vCPU",
                      )}
                      ,{" "}
                      {range(
                        item.plans.map((plan) => plan.ram),
                        "GB RAM",
                      )}
                    </span>
                    <span className={styles.from}>
                      {price ? (
                        <>
                          Từ {price}
                          <span>/tháng</span>
                        </>
                      ) : (
                        "Liên hệ"
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className={table.switchRow}>
              <CycleSwitch className={`${table.switch} ${table.cycles}`} />
            </div>
            {/* Every group is in the HTML; only the chosen one is shown. */}
            {groups.map((item, index) => (
              <div key={item.name} hidden={index !== group} data-group-plans>
                <div
                  className={`${table.plans} ${styles.plans}`}
                  data-columns={item.plans.length > 4 ? 3 : 4}
                >
                  {item.plans.map((plan) => (
                    <PlanCard key={plan.pid} plan={plan} />
                  ))}
                </div>
              </div>
            ))}
          </>
        ) : (
          <PriceUnavailable />
        )}
        {children}
      </div>
    </section>
  );
}
