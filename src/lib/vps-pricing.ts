import {
  pricingGids,
  standardPricingGids,
  type BillingCycle,
  type VpsProduct,
  type VpsPrices,
} from "@/data/vps-pricing";
import { fetchPricingFeed } from "./pricing-feed";

const cycles: BillingCycle[] = [
  "monthly",
  "quarterly",
  "semiannually",
  "annually",
  "biennially",
  "triennially",
];

type FeedStock = { stockcontrol?: unknown; stocklevel?: unknown };
/** Packages without stock control never run out. */
function isSoldOut(item: FeedStock) {
  return String(item.stockcontrol) === "true" && Number(item.stocklevel) <= 0;
}

export async function getVpsProducts(gid: number): Promise<VpsProduct[]> {
  if (!pricingGids.includes(gid)) throw new Error("Unknown VPS pricing group");
  // Same public endpoint, group IDs and 60-second revalidation as the source app.
  const products = await fetchPricingFeed(
    `https://support.interdata.vn/packages.php?gid=${gid}`,
  );
  if (!products.length) throw new Error("VPS pricing is unavailable");
  return products.map((item: VpsProduct & FeedStock) => {
    if (
      !Number.isInteger(item.pid) ||
      !["name", "slug", "description", "product_url"].every(
        (field) => typeof item[field as keyof VpsProduct] === "string",
      ) ||
      !item.pricing?.VND
    )
      throw new Error("Invalid VPS product data");
    const url = new URL(item.product_url);
    if (url.protocol !== "https:" || url.hostname !== "support.interdata.vn")
      throw new Error("Invalid VPS checkout URL");
    return {
      pid: item.pid,
      gid,
      name: item.name,
      slug: item.slug,
      description: item.description,
      product_url: item.product_url,
      pricing: {
        VND: Object.fromEntries(
          cycles.flatMap((cycle) => {
            const value = item.pricing.VND[cycle];
            return value !== undefined && Number.isFinite(Number(value))
              ? [[cycle, String(value)]]
              : [];
          }),
        ),
      },
      ...(isSoldOut(item) && { soldOut: true as const }),
    };
  });
}

export async function getAllVpsPrices(
  gids = standardPricingGids,
): Promise<VpsPrices> {
  const results = await Promise.allSettled(gids.map(getVpsProducts));
  return Object.fromEntries(
    results.map((result, index) => [
      gids[index],
      result.status === "fulfilled" ? result.value : null,
    ]),
  );
}
