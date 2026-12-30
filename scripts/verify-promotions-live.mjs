// Compares the homepage banner's plan configuration with the live price feed.
// Needs the network, so it is kept apart from the build and `test:promotions`.
import assert from "node:assert/strict";
import { loadProjectModule } from "./load-project-typescript.mjs";

const { homePromotionPlans } = loadProjectModule("src/data/home-promotion.ts");
const { getPromotionPlans } = loadProjectModule(
  "src/lib/home-promotion-pricing.ts",
);
const { productSpecs } = loadProjectModule("src/data/vps-pricing.ts");

const response = await fetch(
  "https://support.interdata.vn/packages.php?gid=109",
  { signal: AbortSignal.timeout(15000) },
);
assert.ok(response.ok, `Pricing HTTP ${response.status}`);
const { products } = await response.json();

for (const { pid, name, ram, vcore, nvme } of homePromotionPlans) {
  const product = products.find((item) => item.pid === pid);
  assert.ok(product, `${name}: pid ${pid} is missing from the feed`);
  assert.equal(product.name.toLowerCase(), name.toLowerCase());
  const specs = productSpecs(product).join("\n");
  for (const pattern of [
    `^${vcore} vCore\\b`,
    `^${ram} GB RAM\\b`,
    `^${nvme} GB SSD NVMe\\b`,
  ])
    assert.match(specs, new RegExp(pattern, "im"), name);
}
for (const plan of await getPromotionPlans()) {
  assert.ok(plan.offer?.saving, `${plan.name}: price or list price missing`);
  console.log(
    `PASS ${plan.name}: ${plan.offer.price}, ${plan.offer.originalPrice}, ${plan.offer.orderUrl}${plan.available ? "" : " (sold out)"}`,
  );
}
