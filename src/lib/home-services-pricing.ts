import "server-only";
import { colocationPlans } from "@/data/colocation";
import {
  defaultServiceNote,
  homeServiceGroups,
  type HomeService,
  type PlanSource,
} from "@/data/home-services";
import {
  checkoutUrl,
  formatVnd,
  productSpecs,
  type BillingCycle,
} from "@/data/vps-pricing";
import { inStock, settleWithin } from "./home-promotion-pricing";
import { fetchPricingFeed, type PricingFeedProduct } from "./pricing-feed";

export type ServicePlan = {
  id: string;
  spec: string;
  more: string;
  price: string;
  /** Payment term, when the price is not a one-month price. */
  term?: string;
  /** Null when the plan is sold out. */
  order: { href: string; text: string; label: string } | null;
  highlighted: boolean;
};
export type ServicePricing = {
  plans: ServicePlan[];
  /** Lowest price among the plans in stock. */
  from: { price: string; term?: string } | null;
  /** Lowest price that is really sold by the month. */
  monthlyFrom: number | null;
  note: string;
};
export type HomeServicePrices = Record<string, ServicePricing>;

/* Portal feeds */

/*
 * The last usable answer of each group is kept here rather than in the Next.js
 * cache, which hands the first visitor after a quiet period an outdated price
 * and would store an HTTP 200 that carries an error body.
 */
const freshFor = 60_000;
/** Older prices are refreshed before the page shows them. */
const reusableFor = 120_000;
const retryAfter = 15_000;
const waitLimit = 3000;

type Feed = {
  products: PricingFeedProduct[] | null;
  loadedAt: number;
  startedAt: number;
  failedAt: number;
  pending: Promise<void> | null;
};
const feeds = new Map<number, Feed>();

async function refresh(gid: number, feed: Feed) {
  try {
    // Without "module" the portal leaves out the dedicated servers.
    const products = await fetchPricingFeed(
      `https://support.interdata.vn/packages.php?gid=${gid}&module`,
      { revalidate: 0 },
    );
    if (!products.some((product) => findOffer(product)))
      throw new Error("No prices in feed");
    feed.products = products;
    feed.loadedAt = feed.startedAt;
  } catch {
    feed.failedAt = Date.now();
  } finally {
    feed.pending = null;
  }
}

/** Never rejects. Null until the group has loaded once. */
async function getProducts(gid: number) {
  let feed = feeds.get(gid);
  if (!feed) {
    feed = {
      products: null,
      loadedAt: -Infinity,
      startedAt: -Infinity,
      failedAt: -Infinity,
      pending: null,
    };
    feeds.set(gid, feed);
  }
  const now = Date.now();
  const age = now - feed.loadedAt;
  if (!feed.pending && age >= freshFor && now - feed.failedAt >= retryAfter) {
    feed.startedAt = now;
    feed.pending = refresh(gid, feed);
  }
  // A request that already kept one visitor waiting does not hold up the next.
  if (feed.pending && age >= reusableFor && now - feed.startedAt < waitLimit)
    await settleWithin(feed.pending, waitLimit);
  return feed.products;
}

/* Plans */

const cycles: readonly [BillingCycle, number][] = [
  ["monthly", 1],
  ["quarterly", 3],
  ["semiannually", 6],
  ["annually", 12],
  ["biennially", 24],
  ["triennially", 36],
];

const cyclePrice = (product: PricingFeedProduct, cycle: BillingCycle) => {
  const amount = Number(product?.pricing?.VND?.[cycle]);
  return amount > 0 ? amount : null;
};

/** The shortest term on sale, or `term` when that one is on sale. */
function findOffer(product: PricingFeedProduct, term?: BillingCycle) {
  const ordered = [...cycles].sort(
    ([a], [b]) => Number(b === term) - Number(a === term),
  );
  for (const [cycle, months] of ordered) {
    const total = cyclePrice(product, cycle);
    if (total !== null)
      return { cycle, months, total, monthly: Math.ceil(total / months) };
  }
  return null;
}

function readSpecs(product: PricingFeedProduct) {
  const text = productSpecs({
    ...product,
    description: String(product.description ?? ""),
  }).join("\n");
  const cpu = text.match(/(\d+)\s*(vCPU|vCore)/i);
  const cores = text.match(/(\d+)\s*core/i);
  const model = text.match(/(\d+)\s*CPU x Intel\s+(Xeon[^(\n]*?)\s*\(/i);
  const ram = text.match(/(\d+)\s*GB\s*(?:RAM|DDR)/i);
  const disk = text.match(
    /(?:(\d+)\s*x\s*)?([\d.]+)\s*(GB|TB)\s*(SSD NVMe|NVMe|SSD)/i,
  );
  const traffic = text.match(/([\d.]+)\s*(GB|TB)\s*băng thông/i);
  const port = text.match(/([\d.]+)\s*([GM]bps)\s*Network/i);

  const processor = cpu
    ? `${cpu[1]} ${/core/i.test(cpu[2]) ? "vCore" : "vCPU"}`
    : cores && `${cores[1]} nhân`;
  return {
    spec:
      processor && ram ? `${processor}, ${ram[1]} GB RAM` : product.name.trim(),
    more: [
      model && `${model[1]} x ${model[2]}`,
      disk &&
        `${disk[1] ? `${disk[1]} x ` : ""}${disk[2]} ${disk[3].toUpperCase()} ${/nvme/i.test(disk[4]) ? "NVMe" : "SSD"}`,
      traffic
        ? `${traffic[1]} ${traffic[2].toUpperCase()} băng thông`
        : port && `mạng ${port[1]} ${port[2]}`,
    ]
      .filter(Boolean)
      .join(", "),
    size: [
      Number((cpu ?? cores)?.[1]) || 1,
      Number(ram?.[1]) || 1,
      (Number(disk?.[2]) || 1) * (/tb/i.test(disk?.[3] ?? "") ? 1000 : 1),
    ],
  };
}

/** Hanoi and Viettel plans, quotes and test products are not part of a line. */
const isOtherLine = (name: string) =>
  /-\s*(?:HN|VT)\s*$|custom|test/i.test(name);

function readLine(products: PricingFeedProduct[], source: PlanSource) {
  return products
    .filter(
      (product) =>
        Number.isInteger(product?.pid) &&
        typeof product.name === "string" &&
        !isOtherLine(product.name) &&
        (!source.slug || source.slug.test(String(product.slug))) &&
        String(product.product_url).startsWith("https://support.interdata.vn/"),
    )
    .map((product) => {
      const offer = findOffer(product, source.term);
      return {
        product,
        offer,
        available: offer !== null && inStock(product),
        ...readSpecs(product),
      };
    });
}
type Candidate = ReturnType<typeof readLine>[number];

const monthlyOf = ({ offer }: Candidate) => offer?.monthly ?? Infinity;
const byPrice = (a: Candidate, b: Candidate) => monthlyOf(a) - monthlyOf(b);

/** CPU and RAM decide; storage only separates plans that tie on both. */
const distance = (a: Candidate, b: Candidate) =>
  a.size.reduce(
    (sum, value, index) =>
      sum +
      Math.abs(Math.log2(value / b.size[index])) * (index === 2 ? 0.01 : 1),
    0,
  );

function choosePlans(line: Candidate[], source: PlanSource) {
  const wanted = source.plans.map((pid) =>
    line.find(({ product }) => product.pid === pid),
  );
  if (source.keepSoldOut)
    return wanted.filter((plan) => plan !== undefined && plan.offer !== null);

  const shown = wanted.filter((plan) => plan?.available);
  for (const missing of wanted.filter((plan) => !plan?.available)) {
    const [next] = line
      .filter((plan) => plan.available && !shown.includes(plan))
      .sort(
        (a, b) =>
          (missing ? distance(a, missing) - distance(b, missing) : 0) ||
          byPrice(a, b),
      );
    if (next) shown.push(next);
  }
  return shown;
}

const termNote = (months: number, source: PlanSource) => {
  if (source.term) return `khi thuê ${months} tháng`;
  return months > 1 ? `thanh toán ${months} tháng` : undefined;
};

function offerNote(service: HomeService, plans: Candidate[]) {
  const discounts = plans.map(({ product }) => {
    const monthly = cyclePrice(product, "monthly");
    const annually = cyclePrice(product, "annually");
    return monthly && annually ? 1 - annually / (monthly * 12) : 0;
  });
  const percents = new Set(discounts.map((value) => Math.round(value * 100)));
  if (service.offerNote === "annual-discount") {
    const [percent] = percents;
    if (percents.size === 1 && percent > 0)
      return `Giảm ${percent}% khi mua 1 năm`;
  }
  if (
    service.offerNote === "annual-cheaper" &&
    discounts.length &&
    discounts.every((value) => value > 0)
  )
    return "Giá thấp hơn khi trả theo năm";
  if (service.offerNote === "free-server") {
    const years = new Set(
      plans.map(
        ({ product }) =>
          productSpecs(product)
            .join(" ")
            .match(/tặng server\s+khi đăng ký\s+(\d+)\s*năm/i)?.[1],
      ),
    );
    const [year] = years;
    if (years.size === 1 && year) return `Tặng server khi đăng ký ${year} năm`;
  }
  return service.note ?? defaultServiceNote;
}

function priceService(
  service: HomeService,
  source: PlanSource,
  products: PricingFeedProduct[] | null,
): ServicePricing {
  const line = products ? readLine(products, source) : [];
  const available = line.filter((plan) => plan.available).sort(byPrice);
  const plans = choosePlans(line, source)
    .filter((plan) => plan !== undefined)
    .sort(byPrice);
  const cheapest = available[0]?.offer;
  const monthly = available.flatMap(({ offer }) =>
    offer?.cycle === "monthly" ? [offer.total] : [],
  );
  return {
    plans: plans.flatMap(({ product, offer, available, spec, more }) => {
      if (!offer) return [];
      const total =
        offer.months > 1
          ? `, ${formatVnd(offer.total)} cho ${offer.months} tháng`
          : "";
      return {
        id: String(product.pid),
        spec,
        more,
        price: formatVnd(offer.monthly),
        term: termNote(offer.months, source),
        order: available
          ? {
              href: checkoutUrl(product, offer.cycle),
              text: "Đăng ký",
              label: `Đăng ký ${service.name} ${spec}${total}`,
            }
          : null,
        highlighted: available && product.pid === source.highlighted,
      };
    }),
    from: cheapest
      ? {
          price: formatVnd(cheapest.monthly),
          term: termNote(cheapest.months, source),
        }
      : null,
    monthlyFrom: monthly.length ? Math.min(...monthly) : null,
    note: offerNote(service, plans),
  };
}

function priceColocation(service: HomeService): ServicePricing {
  const lowest = Math.min(
    ...colocationPlans.map(({ monthlyPrice }) => monthlyPrice),
  );
  const cabinet = colocationPlans.find(({ id }) => id === "42u");
  return {
    plans: colocationPlans.slice(0, 3).map((plan) => ({
      id: plan.id,
      spec: plan.rack,
      more:
        plan.specs
          .find((spec) => spec.startsWith("Power "))
          ?.replace("Power", "Nguồn") ?? "",
      price: formatVnd(plan.monthlyPrice),
      order: {
        href: `${service.href}#support`,
        text: "Liên hệ",
        label: `Liên hệ về ${service.name} ${plan.rack}`,
      },
      highlighted: plan.highlighted,
    })),
    from: { price: formatVnd(lowest) },
    monthlyFrom: lowest,
    note: cabinet
      ? `Tủ rack ${cabinet.rack}: ${formatVnd(cabinet.monthlyPrice)}/tháng`
      : defaultServiceNote,
  };
}

/** Never rejects; a group that cannot be loaded only affects its own service. */
export async function getHomeServicePrices(): Promise<HomeServicePrices> {
  const services = homeServiceGroups.flatMap((group) => group.services);
  return Object.fromEntries(
    await Promise.all(
      services.map(async (service) => [
        service.id,
        service.source
          ? priceService(
              service,
              service.source,
              await getProducts(service.source.gid),
            )
          : priceColocation(service),
      ]),
    ),
  );
}
