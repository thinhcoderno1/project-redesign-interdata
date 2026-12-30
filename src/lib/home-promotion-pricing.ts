import "server-only";
import {
  canhMePlatinumPerformanceGid,
  ORIGINAL_PRICE_BY_PID,
} from "@/components/canh-me/data";
import {
  homePromotionPlans,
  type HomePromotionPlan,
} from "@/data/home-promotion";
import { formatVnd } from "@/data/vps-pricing";
import { getProductOrderUrl } from "./canh-me-pricing";
import { fetchPricingFeed, type PricingFeedProduct } from "./pricing-feed";

const cycle = "annually";
const waitLimit = 3000;

export type PricedPromotionPlan = HomePromotionPlan & {
  available: boolean;
  /** Null when the plan has no price to show. */
  offer: {
    amount: number;
    price: string;
    monthly: string;
    originalPrice?: string;
    saving?: string;
    orderUrl: string;
  } | null;
};

/**
 * The last usable feed. Next.js already keeps a cached feed when refreshing it
 * fails, but an HTTP 200 that carries an error body would replace that copy.
 */
let lastProducts: PricingFeedProduct[] | null = null;

const annualPrice = (product: PricingFeedProduct | undefined) => {
  const amount = Number(product?.pricing?.VND?.[cycle]);
  return amount > 0 ? amount : null;
};

const findProduct = (products: PricingFeedProduct[], pid: number) =>
  products.find((product) => product.pid === pid);

/** Unknown stock counts as in stock. */
export function inStock({ stockcontrol, stocklevel }: PricingFeedProduct) {
  const controlled =
    stockcontrol === true || stockcontrol === "true" || stockcontrol === "on";
  if (!controlled || stocklevel == null || stocklevel === "") return true;
  return !(Number(stocklevel) <= 0);
}

async function loadProducts() {
  // Same URL and options as /canhme/, so both pages share one cache entry.
  const products = await fetchPricingFeed(
    `https://support.interdata.vn/packages.php?gid=${canhMePlatinumPerformanceGid}`,
  );
  if (
    !homePromotionPlans.some(({ pid }) =>
      annualPrice(findProduct(products, pid)),
    )
  )
    throw new Error("Promotion prices unavailable");
  lastProducts = products;
  return products;
}

/** Resolves to undefined when `promise` is not settled within `ms`. */
export async function settleWithin<T>(promise: Promise<T>, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => resolve(undefined), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

function toPlan(
  plan: HomePromotionPlan,
  products: PricingFeedProduct[],
): PricedPromotionPlan {
  const product = findProduct(products, plan.pid);
  const amount = annualPrice(product);
  if (!product || amount === null)
    return { ...plan, available: false, offer: null };

  const original = Number(
    ORIGINAL_PRICE_BY_PID[plan.pid]?.[cycle]?.replace(/\D/g, ""),
  );
  return {
    ...plan,
    available: inStock(product),
    offer: {
      amount,
      price: formatVnd(amount),
      monthly: formatVnd(Math.round(amount / 12 / 1000) * 1000),
      ...(original > amount
        ? {
            originalPrice: formatVnd(original),
            saving: formatVnd(original - amount),
          }
        : {}),
      orderUrl: getProductOrderUrl(product, cycle, true),
    },
  };
}

/** Plans to show while no price is known. */
export const unpricedPromotionPlans: PricedPromotionPlan[] =
  homePromotionPlans.map((plan) => ({ ...plan, available: true, offer: null }));

/**
 * Never rejects and answers within `waitLimit`. A slower feed keeps loading in
 * the background, so a later request finds it in the cache.
 */
export async function getPromotionPlans(): Promise<PricedPromotionPlan[]> {
  const fresh = await settleWithin(
    loadProducts().catch(() => undefined),
    waitLimit,
  );
  const products = fresh ?? lastProducts;
  return products
    ? homePromotionPlans.map((plan) => toPlan(plan, products))
    : unpricedPromotionPlans;
}
