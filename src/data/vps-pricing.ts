import { decodeHTML } from "entities";
import content from "./vps-content.json";

export type BillingCycle =
  | "monthly"
  | "quarterly"
  | "semiannually"
  | "annually"
  | "biennially"
  | "triennially";
export type VpsProduct = {
  pid: number;
  gid: number;
  name: string;
  slug: string;
  description: string;
  product_url: string;
  pricing: { VND: Partial<Record<BillingCycle, string>> };
  /** Set only when the checkout refuses orders for lack of stock. */
  soldOut?: true;
};
export type VpsPrices = Record<number, VpsProduct[] | null>;

export const vpsPremiumOriginalPrices = {
  481: {
    annually: "3.633.600 \u0111",
    biennially: "6.976.800 \u0111",
    triennially: "10.029.600 \u0111",
  },
  482: {
    annually: "8.596.800 \u0111",
    biennially: "16.358.400 \u0111",
    triennially: "23.284.800 \u0111",
  },
  483: {
    annually: "21.792.000 \u0111",
    biennially: "34.416.000 \u0111",
    triennially: "49.392.000 \u0111",
  },
  484: {
    annually: "29.625.600 \u0111",
    biennially: "57.292.800 \u0111",
    triennially: "83.001.600 \u0111",
  },
} as const;

export const standardPricingGids = content.pricing.services.map(
  (service) => service.gid,
);
// Keep the public API compatible; the service page loads only standard groups.
export const pricingGids = [100, ...standardPricingGids];
export const visibleProducts = (products: VpsProduct[]) =>
  products.filter((product) => !product.name.toLowerCase().includes("custom"));
export const formatVnd = (value: string | number | undefined) => {
  const number = value === undefined ? NaN : Number(value);
  return Number.isFinite(number) && number >= 0
    ? `${new Intl.NumberFormat("vi-VN").format(number)}đ`
    : "Liên hệ";
};
export function standardPrice(product: VpsProduct) {
  const monthly = Number(product.pricing.VND.monthly);
  return monthly > 0
    ? { value: product.pricing.VND.monthly, period: "tháng" }
    : { value: product.pricing.VND.quarterly, period: "3 tháng" };
}
export function productSpecs(product: VpsProduct, hotDeal = false) {
  return decodeHTML(
    product.description
      .replace(/<br\s*\/?\s*>/gi, "\n")
      .replace(/<[^>]*>/g, ""),
  )
    .split(hotDeal ? /\r?\n/ : /\r?\n|\?/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !hotDeal || !line.toUpperCase().includes("GIA HẠN"));
}
export function checkoutUrl(
  product: Pick<VpsProduct, "product_url">,
  cycle?: BillingCycle,
) {
  if (!cycle) return product.product_url;
  const separator = product.product_url.includes("?") ? "&" : "?";
  return `${product.product_url}${separator}billingcycle=${cycle}`;
}
