import type { BillingCycle } from "@/data/vps-pricing";

export type VpsLocation = "hcm" | "hn";
/** One package of the billing feed, with the specs read from its description. */
export type VpsPlan = {
  pid: number;
  name: string;
  location: VpsLocation;
  cpu: number | null;
  ram: number | null;
  disk: number | null;
  diskType: "NVMe" | "SSD";
  bandwidth: string | null;
  port: string | null;
  /** Checkout URL up to `billingcycle=`; append the cycle key. */
  checkoutBase: string;
  soldOut: boolean;
  /** Total amount per billing cycle; cycles that are not sold are left out. */
  totals: Partial<Record<BillingCycle, number>>;
};

export const vpsCycles: { key: BillingCycle; months: number }[] = [
  { key: "monthly", months: 1 },
  { key: "quarterly", months: 3 },
  { key: "semiannually", months: 6 },
  { key: "annually", months: 12 },
  { key: "biennially", months: 24 },
  { key: "triennially", months: 36 },
];

const number = new Intl.NumberFormat("vi-VN");
export const formatPrice = (value: number) =>
  `${number.format(Math.round(value))}đ`;

export function planTitle(plan: VpsPlan) {
  return plan.cpu && plan.ram
    ? `${plan.cpu} vCPU, ${plan.ram} GB RAM`
    : plan.name;
}

export const plansAt = (plans: VpsPlan[], location: VpsLocation) =>
  plans.filter((plan) => plan.location === location);

/** The HCM package with exactly these specs. */
export const findPlan = (
  plans: VpsPlan[] | null,
  { cpu, ram, disk }: { cpu: number; ram: number; disk: number },
) =>
  plansAt(plans ?? [], "hcm").find(
    (plan) => plan.cpu === cpu && plan.ram === ram && plan.disk === disk,
  ) ?? null;

export const cyclesOf = (plans: VpsPlan[]) =>
  vpsCycles.filter(({ key }) => plans.some((plan) => plan.totals[key]));

/** Price of one plan for one cycle, or null when that cycle is not sold. */
export function planOffer(plan: VpsPlan, months: number) {
  const cycle = vpsCycles.find((item) => item.months === months);
  const total = cycle && plan.totals[cycle.key];
  if (!cycle || !total) return null;
  const monthly = plan.totals.monthly;
  return {
    total,
    perMonth: total / months,
    saving: monthly ? Math.max(0, monthly * months - total) : 0,
    href: plan.checkoutBase + cycle.key,
  };
}

/**
 * Discount shared by every plan of the list, so the badge never promises more
 * than a plan gives. 0 when the list is not sold by the month.
 */
export function cycleDiscount(plans: VpsPlan[], months: number) {
  const discounts = plans.flatMap((plan) => {
    const offer = planOffer(plan, months);
    if (!offer) return [];
    const monthly = plan.totals.monthly;
    return [monthly ? (offer.saving / (monthly * months)) * 100 : 0];
  });
  return discounts.length ? Math.round(Math.min(...discounts)) : 0;
}

/** Cheapest monthly price of the HCM plans in stock, each at its shortest cycle. */
export function lowestPrice(plans: VpsPlan[]) {
  const prices = plansAt(plans, "hcm").flatMap((plan) => {
    if (plan.soldOut) return [];
    const shortest = cyclesOf([plan])[0];
    return shortest ? [planOffer(plan, shortest.months)!.perMonth] : [];
  });
  return prices.length ? Math.min(...prices) : null;
}

/** Cheapest price of all lines, or null until every line has loaded. */
export function lowestOverall(lines: Record<string, VpsPlan[] | null>) {
  const all = Object.values(lines);
  if (all.some((plans) => !plans)) return null;
  // A line without stock has no price of its own.
  const prices = all.flatMap((plans) => lowestPrice(plans!) ?? []);
  return prices.length ? Math.min(...prices) : null;
}
