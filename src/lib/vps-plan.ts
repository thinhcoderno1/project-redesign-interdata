import {
  checkoutUrl,
  productSpecs,
  visibleProducts,
  type VpsProduct,
} from "@/data/vps-pricing";
import { vpsCycles, type VpsPlan } from "./vps-plan-price";

function parsePlan(product: VpsProduct): VpsPlan {
  const specs = productSpecs(product);
  const match = (pattern: RegExp) =>
    specs.map((line) => line.match(pattern)).find(Boolean) ?? null;
  const amount = (pattern: RegExp) => {
    const found = match(pattern);
    return found ? Number(found[1]) : null;
  };
  const traffic = specs.find((line) => /băng thông|bandwidth/i.test(line));
  const quota = traffic?.match(/(\d+)\s*([GT]B)/i);
  const port = match(/(\d+)\s*([MG]bps)/i);
  return {
    pid: product.pid,
    name: product.name.trim(),
    // Hanoi packages carry an "HN" suffix; every other package runs in HCMC.
    location: /\bHN\b/i.test(product.name) ? "hn" : "hcm",
    cpu: amount(/(\d+)\s*vCPU/i),
    ram: amount(/(\d+)\s*GB\s*RAM/i),
    disk: amount(/(\d+)\s*GB\s*(?:SSD|NVMe)/i),
    diskType: match(/NVMe/i) ? "NVMe" : "SSD",
    bandwidth: quota
      ? `${quota[1]} ${quota[2].toUpperCase()}`
      : traffic && /unlimited|không giới hạn/i.test(traffic)
        ? "Không giới hạn"
        : null,
    port: port ? `${port[1]} ${port[2]}` : null,
    checkoutBase: checkoutUrl(product, "monthly").slice(0, -"monthly".length),
    soldOut: product.soldOut === true,
    totals: Object.fromEntries(
      vpsCycles.flatMap(({ key }) => {
        // The feed uses -1 for cycles that are not sold.
        const total = Number(product.pricing.VND[key]);
        return total > 0 ? [[key, total]] : [];
      }),
    ),
  };
}

/** Plans of one pricing group, or null when the feed gave nothing usable. */
export function parseVpsPlans(products: VpsProduct[] | null | undefined) {
  const plans = visibleProducts(products ?? []).map(parsePlan);
  return plans.length ? plans : null;
}
