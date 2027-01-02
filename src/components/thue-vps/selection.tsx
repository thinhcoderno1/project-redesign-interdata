"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  defaultLine,
  defaultMonths,
  popularPlanIndex,
  vpsLines,
  vpsNeeds,
  type VpsLineKey,
  type VpsPlansByLine,
} from "@/data/thue-vps";
import {
  cyclesOf,
  findPlan,
  planOffer,
  plansAt,
  type VpsLocation,
  type VpsPlan,
} from "@/lib/vps-plan-price";

type Choice = {
  need: number;
  line: VpsLineKey;
  location: VpsLocation;
  months: number;
  /** The sticky bar follows the hero suggestion until the table is used. */
  followNeed: boolean;
};

export async function loadPlans(gid: number, signal?: AbortSignal) {
  const response = await fetch(`/api/vps-pricing/?gid=${gid}`, { signal });
  if (!response.ok) throw new Error("Pricing unavailable");
  const { products } = await response.json();
  // Only needed when the server had no price, so keep it out of the bundle.
  const { parseVpsPlans } = await import("@/lib/vps-plan");
  return parseVpsPlans(products);
}

/** Keeps the choice valid: a sold location, then the shortest sold cycle. */
function settle(choice: Choice, plans: VpsPlansByLine): Choice {
  const linePlans = plans[choice.line];
  if (!linePlans) return choice;
  const location = plansAt(linePlans, choice.location).length
    ? choice.location
    : "hcm";
  const cycles = cyclesOf(plansAt(linePlans, location));
  const months = cycles.some((cycle) => cycle.months === choice.months)
    ? choice.months
    : (cycles[0]?.months ?? choice.months);
  return { ...choice, location, months };
}

const initialChoice: Choice = {
  need: 0,
  line: defaultLine,
  location: "hcm",
  months: defaultMonths,
  followNeed: true,
};

/** Location and cycle of a line that is not chosen. */
export const defaultView = (line: VpsLineKey, plans: VpsPlansByLine) =>
  settle({ ...initialChoice, line }, plans);

/** The package suggested for a need, when it is sold by the month. */
export function suggestedPlan(
  need: (typeof vpsNeeds)[number],
  plans: VpsPlansByLine,
) {
  const match = findPlan(plans[need.line], need);
  return match?.totals.monthly ? match : null;
}

function useSelectionState(initialPlans: VpsPlansByLine) {
  const [plans, setPlans] = useState(initialPlans);
  const [pending, setPending] = useState<VpsLineKey | null>(null);
  const [stored, setChoice] = useState(initialChoice);

  useEffect(() => {
    const controller = new AbortController();
    for (const line of vpsLines) {
      if (initialPlans[line.key]) continue;
      loadPlans(line.gid, controller.signal)
        .then((loaded) =>
          setPlans((previous) => ({ ...previous, [line.key]: loaded })),
        )
        .catch(() => {
          /* The visible retry action remains available. */
        });
    }
    return () => controller.abort();
  }, [initialPlans]);

  return useMemo(() => {
    const choice = settle(stored, plans);
    const choose = (change: Partial<Choice>) =>
      setChoice(settle({ ...choice, ...change }, plans));
    const need = vpsNeeds[choice.need];
    const suggested = suggestedPlan(need, plans);
    const visible = plansAt(plans[choice.line] ?? [], choice.location);
    return {
      plans,
      choice,
      need,
      suggested,
      visible,
      popular: (visible[popularPlanIndex] ??
        visible[0] ??
        null) as VpsPlan | null,
      pending,
      pickNeed: (index: number) => choose({ need: index, followNeed: true }),
      showNeedLine: () =>
        choose({ line: need.line, location: "hcm", months: 1 }),
      pickLine: (line: VpsLineKey) => choose({ line, followNeed: false }),
      pickLocation: (location: VpsLocation) =>
        choose({ location, followNeed: false }),
      pickMonths: (months: number) => choose({ months, followNeed: false }),
      async retry(key: VpsLineKey) {
        if (pending) return;
        setPending(key);
        try {
          const gid = vpsLines.find((line) => line.key === key)!.gid;
          const loaded = await loadPlans(gid);
          setPlans((previous) => ({ ...previous, [key]: loaded }));
        } catch {
          /* Leave the message and the retry button in place. */
        } finally {
          setPending(null);
        }
      },
    };
  }, [plans, stored, pending]);
}

const Selection = createContext<ReturnType<typeof useSelectionState> | null>(
  null,
);

export function SelectionProvider({
  plans,
  children,
}: {
  plans: VpsPlansByLine;
  children: ReactNode;
}) {
  return <Selection value={useSelectionState(plans)}>{children}</Selection>;
}

export function useSelection() {
  const value = useContext(Selection);
  if (!value) throw new Error("useSelection needs a SelectionProvider");
  return value;
}

export const monthlyOffer = (plan: VpsPlan | null) =>
  plan ? planOffer(plan, 1) : null;
