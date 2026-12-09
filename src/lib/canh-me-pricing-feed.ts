import type { ApiProduct } from "./canh-me-pricing";
import { fetchPricingFeed } from "./pricing-feed";

export async function fetchAllGroupPricing(
  gids: readonly number[],
): Promise<Record<number, ApiProduct[]>> {
  const allowed = [108, 100, 87, 97, 95, 93, 89, 96, 92];
  const entries = await Promise.all(
    gids.map(async (gid) => {
      if (!allowed.includes(gid)) return [gid, []] as const;
      try {
        const { products: feedProducts, source } = await fetchPricingFeed(
          `https://support.interdata.vn/packages.php?gid=${gid}&module`,
        );
        const products = feedProducts
          .filter(
            (product: ApiProduct) =>
              Number.isInteger(product.pid) &&
              typeof product.name === "string" &&
              typeof product.description === "string" &&
              product.pricing?.VND,
          )
          .map((product) => ({ ...product, ...source, gid }));
        return [gid, products] as const;
      } catch {
        return [gid, []] as const;
      }
    }),
  );
  return Object.fromEntries(entries);
}
