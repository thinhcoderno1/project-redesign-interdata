"use client";

import { RegisterLink } from "@/components/thue-vps/register-link";
import {
  cycleDiscount,
  planOffer,
  planTitle,
  type VpsPlan,
} from "@/lib/vps-plan-price";
import { useAmdSelection } from "./amd-selection";
import table from "@/components/thue-vps/pricing.module.css";

/** Billing cycles; `only` limits the list to a few of the cycles on sale. */
export function CycleSwitch({
  only,
  className,
}: {
  only?: number[];
  className: string;
}) {
  const { plans, cycles, months: current, pickMonths } = useAmdSelection();
  return (
    <div className={className} role="group" aria-label="Chu kỳ thanh toán">
      {cycles
        .filter(({ months }) => !only || only.includes(months))
        .map(({ months }) => {
          const discount = cycleDiscount(plans, months);
          return (
            <button
              key={months}
              type="button"
              data-months={months}
              aria-pressed={months === current}
              onClick={() => pickMonths(months)}
            >
              {months} tháng {discount > 0 && <b>−{discount}%</b>}
            </button>
          );
        })}
    </div>
  );
}

export function AmdRegisterLink({
  plan,
  source,
  className,
  children,
}: {
  plan: VpsPlan;
  source: "configurator" | "pricing" | "sticky_bar";
  className: string;
  children?: string;
}) {
  const { months } = useAmdSelection();
  const name = `VPS AMD ${planTitle(plan)}`;
  return (
    <RegisterLink
      href={planOffer(plan, months)?.href}
      soldOut={plan.soldOut}
      label={`${name}, ${months} tháng`}
      plan={name}
      months={months}
      source={source}
      className={className}
    >
      {children}
    </RegisterLink>
  );
}

export function PriceUnavailable() {
  const { pending, retry } = useAmdSelection();
  return (
    <div className={table.unavailable} role="status">
      <p>Chưa tải được bảng giá. Vui lòng thử lại hoặc liên hệ tư vấn.</p>
      <button
        type="button"
        className={table.toggle}
        disabled={pending}
        onClick={retry}
      >
        {pending ? "Đang tải…" : "Thử lại"}
      </button>
    </div>
  );
}
