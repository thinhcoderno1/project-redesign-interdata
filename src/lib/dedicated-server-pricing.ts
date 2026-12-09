import {
  dedicatedBillingCycles,
  dedicatedPricingGid,
  type DedicatedProduct,
} from "@/data/dedicated-server";
import { fetchPricingFeed } from "./pricing-feed";

export async function getDedicatedProducts(): Promise<DedicatedProduct[]> {
  const { products, source } = await fetchPricingFeed(
    `https://support.interdata.vn/packages.php?gid=${dedicatedPricingGid}&module`,
  );
  if (!products.length) throw new Error("Dedicated Server pricing unavailable");

  // Preserve source order, specifications, checkout URLs and stock control.
  return products.map((item) => {
    if (
      !item ||
      !Number.isInteger(item.pid) ||
      Number(item.gid) !== dedicatedPricingGid ||
      ![item.name, item.slug, item.description, item.product_url].every(
        (v) => typeof v === "string" && v.trim(),
      ) ||
      !item.pricing?.VND
    )
      throw new Error("Invalid Dedicated Server product");
    const url = new URL(item.product_url);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "support.interdata.vn" ||
      url.username ||
      url.password
    )
      throw new Error("Invalid Dedicated Server checkout URL");
    const pricing = Object.fromEntries(
      dedicatedBillingCycles.flatMap(({ key }) => {
        const value = item.pricing.VND[key];
        return typeof value === "string" &&
          value.trim() &&
          Number.isFinite(Number(value)) &&
          Number(value) >= 0
          ? [[key, value]]
          : [];
      }),
    );
    if (!Object.keys(pricing).length)
      throw new Error("Missing Dedicated Server prices");
    const stockControlled =
      item.stockcontrol === true ||
      item.stockcontrol === "true" ||
      item.stockcontrol === "on";
    return {
      ...source,
      pid: item.pid,
      gid: dedicatedPricingGid,
      name: item.name,
      slug: item.slug,
      description: item.description,
      product_url: item.product_url,
      pricing: { VND: pricing },
      setupFees: Object.fromEntries(
        dedicatedBillingCycles.flatMap(({ key, setupKey }) => {
          const value = (item.pricing.VND as Record<string, unknown>)[setupKey];
          return typeof value === "string" &&
            value.trim() &&
            Number.isFinite(Number(value)) &&
            Number(value) >= 0
            ? [[key, value]]
            : [];
        }),
      ),
      available: !(stockControlled && Number(item.stocklevel ?? 0) <= 0),
    };
  });
}
