import { decodeHTML } from "entities";
import { checkoutUrl } from "@/data/vps-pricing";
import type { BillingCycle, VpsProduct } from "@/data/vps-pricing";
import type {
  BlackFridayProduct,
  ReferencePrice,
} from "./black-friday-pricing";

export type PricingPeriod = BillingCycle;
export type ApiProduct = VpsProduct;
export type CanhMeProduct =
  | (ApiProduct & {
      amdReferencePrices?: Partial<Record<PricingPeriod, ReferencePrice>>;
    })
  | BlackFridayProduct;
export const PERIOD_SUFFIX: Record<PricingPeriod, string> = {
  monthly: "/tháng",
  quarterly: "/3 tháng",
  semiannually: "/6 tháng",
  annually: "/năm",
  biennially: "/2 năm",
  triennially: "/3 năm",
};
export const PERIOD_LABEL: Record<PricingPeriod, string> = {
  monthly: "1 tháng",
  quarterly: "3 tháng",
  semiannually: "6 tháng",
  annually: "1 năm",
  biennially: "2 năm",
  triennially: "3 năm",
};
export function getProductOrderUrl(
  product: ApiProduct,
  period: PricingPeriod,
  useProductUrl?: boolean,
) {
  if (
    useProductUrl &&
    product.product_url?.startsWith("https://support.interdata.vn/")
  ) {
    return checkoutUrl(product, period);
  }
  return `https://support.interdata.vn/cart.php?a=add&pid=${product.pid}&billingcycle=${period}`;
}

export function parseDescriptionSpecs(html: string) {
  return decodeHTML(
    html.replace(/<br\s*\/?\s*>/gi, "\n").replace(/<[^>]+>/g, ""),
  )
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter(Boolean);
}
export function formatVNDPrice(value: string) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0
    ? `${number.toLocaleString("vi-VN")}đ`
    : "";
}
