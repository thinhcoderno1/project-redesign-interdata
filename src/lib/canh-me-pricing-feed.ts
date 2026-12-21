import {
  canhMeAmdGid,
  canhMePlatinumPerformanceGid,
} from "@/components/canh-me/data";
import { dedicatedPricingGid } from "@/data/dedicated-server";
import type { ApiProduct } from "./canh-me-pricing";
import { getDedicatedProducts } from "./dedicated-server-pricing";
import { fetchPricingFeed } from "./pricing-feed";

export async function fetchAllGroupPricing(
  gids: readonly number[],
): Promise<Record<number, ApiProduct[]>> {
  const allowed = [
    canhMeAmdGid,
    canhMePlatinumPerformanceGid,
    100,
    87,
    97,
    95,
    93,
    89,
    dedicatedPricingGid,
    92,
  ];
  const entries = await Promise.all(
    gids.map(async (gid) => {
      if (!allowed.includes(gid)) return [gid, []] as const;
      try {
        if (gid === dedicatedPricingGid)
          return [gid, await getDedicatedProducts()] as const;
        const moduleQuery = [
          87,
          canhMeAmdGid,
          canhMePlatinumPerformanceGid,
        ].includes(gid)
          ? ""
          : "&module";
        const feedProducts = await fetchPricingFeed(
          `https://support.interdata.vn/packages.php?gid=${gid}${moduleQuery}`,
        );
        const products = feedProducts
          .filter(
            (product: ApiProduct) =>
              Number.isInteger(product.pid) &&
              typeof product.name === "string" &&
              typeof product.description === "string" &&
              product.pricing?.VND,
          )
          .map((product) => ({ ...product, gid }));
        return [gid, products] as const;
      } catch {
        return [gid, []] as const;
      }
    }),
  );
  return Object.fromEntries(entries);
}
