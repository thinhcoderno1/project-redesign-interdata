import {
  platinumBillingCycles,
  platinumGroups,
  platinumPricingGroups,
  type PlatinumGid,
  type PlatinumPrices,
} from "@/data/vps-platinum";
import type { VpsProduct } from "@/data/vps-pricing";
import { fetchPricingFeed } from "./pricing-feed";

/** Original Platinum groups, product order, billing totals and checkout URLs. */
export async function getPlatinumProducts(
  gid: PlatinumGid,
): Promise<VpsProduct[]> {
  if (!platinumGroups.some((group) => group.gid === gid))
    throw new Error("Unknown Platinum group");
  const moduleQuery = gid === 101 ? "" : "&module";
  const products = await fetchPricingFeed(
    `https://support.interdata.vn/packages.php?gid=${gid}${moduleQuery}`,
  );
  if (!products.length) throw new Error("Platinum pricing unavailable");
  return products.map((item: VpsProduct) => {
    if (
      !item ||
      !Number.isInteger(item.pid) ||
      item.gid !== gid ||
      !["name", "slug", "description", "product_url"].every(
        (key) => typeof item[key as keyof VpsProduct] === "string",
      ) ||
      !item.pricing?.VND
    )
      throw new Error("Invalid Platinum product");
    const url = new URL(item.product_url);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "support.interdata.vn" ||
      url.username ||
      url.password
    )
      throw new Error("Invalid Platinum checkout URL");
    const pricing = Object.fromEntries(
      platinumBillingCycles.flatMap(({ key }) => {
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
      throw new Error("Missing Platinum prices");
    return {
      pid: item.pid,
      gid,
      name: item.name,
      slug: item.slug,
      description: item.description,
      product_url: item.product_url,
      pricing: { VND: pricing },
    };
  });
}

export async function getPlatinumPrices(): Promise<PlatinumPrices> {
  const results = await Promise.allSettled(
    platinumPricingGroups.map(({ gid }) => getPlatinumProducts(gid)),
  );
  return Object.fromEntries(
    results.map((result, index) => [
      platinumPricingGroups[index].gid,
      result.status === "fulfilled" ? result.value : null,
    ]),
  ) as PlatinumPrices;
}
