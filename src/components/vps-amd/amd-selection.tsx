"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { loadPlans } from "@/components/thue-vps/selection";
import { defaultMonths, popularPlanIndex, vpsLines } from "@/data/thue-vps";
import { amdFits, amdGroups } from "@/data/vps-amd";
import {
  cyclesOf,
  formatPrice,
  lowestPrice,
  planOffer,
  type VpsPlan,
} from "@/lib/vps-plan-price";

const { gid } = vpsLines.find((line) => line.key === "amd")!;

type Choice = {
  /** Package moved to or picked by the visitor; null keeps the default one. */
  pid: number | null;
  months: number;
  group: number;
};

const groupOf = (plan: VpsPlan) => {
  const index = amdGroups.findIndex(({ maxCpu }) => (plan.cpu ?? 0) <= maxCpu);
  return plan.cpu ? index : amdGroups.length - 1;
};

export const fitOf = (plan: VpsPlan) =>
  amdFits.find(
    ({ cpu, ram, disk }) =>
      plan.cpu === cpu && plan.ram === ram && plan.disk === disk,
  )?.fit;

function useSelectionState(initialPlans: VpsPlan[] | null) {
  const [plans, setPlans] = useState(initialPlans);
  const [pending, setPending] = useState(false);
  const [choice, setChoice] = useState<Choice>({
    pid: null,
    months: defaultMonths,
    group: 0,
  });

  useEffect(() => {
    if (initialPlans) return;
    const controller = new AbortController();
    loadPlans(gid, controller.signal)
      .then(setPlans)
      .catch(() => {
        /* The visible retry action remains available. */
      });
    return () => controller.abort();
  }, [initialPlans]);

  return useMemo(() => {
    const list = plans ?? [];
    const popular = list[popularPlanIndex] ?? list[0] ?? null;
    const cycles = cyclesOf(list);
    const change = (next: Partial<Choice>) =>
      setChoice((current) => ({ ...current, ...next }));
    return {
      plans: list,
      popular,
      /** Shared by the slider, the price table and the sticky bar. */
      selected: list.find((plan) => plan.pid === choice.pid) ?? popular,
      picked: choice.pid !== null,
      cycles,
      months: cycles.some(({ months }) => months === choice.months)
        ? choice.months
        : (cycles[0]?.months ?? choice.months),
      group: choice.group,
      groups: amdGroups.map(({ name }, index) => ({
        name,
        plans: list.filter((plan) => groupOf(plan) === index),
      })),
      pending,
      pickPlan: (plan: VpsPlan) =>
        change({ pid: plan.pid, group: groupOf(plan) }),
      pickMonths: (months: number) => change({ months }),
      pickGroup: (group: number) => change({ group }),
      async retry() {
        setPending(true);
        try {
          setPlans(await loadPlans(gid));
        } catch {
          /* Leave the message and the retry button in place. */
        } finally {
          setPending(false);
        }
      },
    };
  }, [plans, choice, pending]);
}

const Selection = createContext<ReturnType<typeof useSelectionState> | null>(
  null,
);

export function AmdSelectionProvider({
  plans,
  children,
}: {
  plans: VpsPlan[] | null;
  children: ReactNode;
}) {
  return <Selection value={useSelectionState(plans)}>{children}</Selection>;
}

export function useAmdSelection() {
  const value = useContext(Selection);
  if (!value) throw new Error("useAmdSelection needs an AmdSelectionProvider");
  return value;
}

/** Cheapest monthly price in stock; renders the fallback without one. */
export function AmdLowestPrice({
  before,
  after,
  fallback = null,
}: {
  before: string;
  after: string;
  fallback?: ReactNode;
}) {
  const lowest = lowestPrice(useAmdSelection().plans);
  return lowest === null ? fallback : `${before}${formatPrice(lowest)}${after}`;
}

/** What is paid for the whole cycle, and what that saves. */
export function billing(plan: VpsPlan, months: number) {
  const offer = planOffer(plan, months);
  if (!offer)
    return { total: `Gói này không bán chu kỳ ${months} tháng`, saving: "" };
  return {
    total:
      months === 1
        ? "Thanh toán từng tháng"
        : `Trả ${formatPrice(offer.total)} cho ${months} tháng`,
    saving: offer.saving ? `Rẻ hơn ${formatPrice(offer.saving)}` : "",
  };
}
