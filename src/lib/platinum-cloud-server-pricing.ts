import {
  platinumCloudBillingCycles,
  platinumCloudPricingGid,
  type PlatinumCloudProduct,
} from "@/data/platinum-cloud-server";
import { fetchPricingFeed } from "./pricing-feed";

export async function getPlatinumCloudProducts(): Promise<
  PlatinumCloudProduct[]
> {
  const { products, source } = await fetchPricingFeed(
    `https://support.interdata.vn/packages.php?gid=${platinumCloudPricingGid}&module`,
  );
  if (!products.length) throw new Error("Platinum Cloud pricing unavailable");
  return products.map((item) => {
    if (
      !item ||
      !Number.isInteger(item.pid) ||
      Number(item.gid) !== platinumCloudPricingGid ||
      ![item.name, item.slug, item.description, item.product_url].every(
        (v) => typeof v === "string" && v.trim(),
      ) ||
      !item.pricing?.VND
    )
      throw new Error("Invalid Platinum Cloud product");
    const url = new URL(item.product_url);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "support.interdata.vn" ||
      url.username ||
      url.password
    )
      throw new Error("Invalid Platinum Cloud checkout URL");
    const pricing = Object.fromEntries(
      platinumCloudBillingCycles.flatMap(({ key }) => {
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
      throw new Error("Missing Platinum Cloud prices");
    const stockControlled =
      item.stockcontrol === true ||
      item.stockcontrol === "true" ||
      item.stockcontrol === "on";
    return {
      ...source,
      pid: item.pid,
      gid: platinumCloudPricingGid,
      name: item.name,
      slug: item.slug,
      description: item.description,
      product_url: item.product_url,
      pricing: { VND: pricing },
      available: !(stockControlled && Number(item.stocklevel ?? 0) <= 0),
    };
  });
}
