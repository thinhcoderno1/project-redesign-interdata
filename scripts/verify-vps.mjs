import { readSchemaNodes } from "./schema-helpers.mjs";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readVpsSource } from "./vps-source.mjs";
import { loadProjectModule } from "./load-project-typescript.mjs";

const sourceRoot = process.argv[2] || "D:/InterData/thue-vps";
const base = process.env.TEST_BASE_URL || "http://localhost:3101";
const directory = process.env.VPS_QA_DIRECTORY || "artifacts/vps/qa";
await fs.mkdir(directory, { recursive: true });
const data = JSON.parse(await fs.readFile("src/data/vps-content.json", "utf8"));
const manifest = JSON.parse(
  await fs.readFile("docs/vps-source-manifest.json", "utf8"),
);
// Set VPS_SKIP_SOURCE=1 on machines without the old VPS project.
if (process.env.VPS_SKIP_SOURCE) console.log("SKIP source content comparison");
else {
  const { data: sourceData } = await readVpsSource(sourceRoot);
  expect(data).toEqual(JSON.parse(JSON.stringify(sourceData)));
  const hash = (bytes) =>
    crypto.createHash("sha256").update(bytes).digest("hex");
  for (const asset of manifest.assets) {
    expect(hash(await fs.readFile(asset.target))).toBe(
      hash(await fs.readFile(path.join(sourceRoot, asset.source))),
    );
    expect(hash(await fs.readFile(asset.target))).toBe(asset.sha256);
  }
  for (const file of manifest.files)
    expect(hash(await fs.readFile(path.join(sourceRoot, file.file)))).toBe(
      file.sha256,
    );
  console.log(
    `PASS source content, visibility flags, ${manifest.assets.length} original assets`,
  );
}

const { buildVpsFaqs } = loadProjectModule("src/data/thue-vps-faq.ts");
const { parseVpsPlans } = loadProjectModule("src/lib/vps-plan.ts");
const { thueVpsSeo } = loadProjectModule("src/lib/thue-vps-seo.ts");
const cycles = [
  ["monthly", 1],
  ["quarterly", 3],
  ["semiannually", 6],
  ["annually", 12],
  ["biennially", 24],
  ["triennially", 36],
];
const lines = [
  ["amd", 67, "VPS AMD", "/vps-amd/"],
  ["platinum", 29, "VPS Platinum FPT", "/vps-platinum/"],
  ["platinum-viettel", 101, "VPS Platinum Viettel"],
  ["gold", 20, "VPS Gold", "/vps-gold/"],
  ["linux", 3, "VPS Linux", "/vps-linux/"],
];
const zalo = "https://zalo.me/2009180325727970604";
const vnd = (value) =>
  `${new Intl.NumberFormat("vi-VN").format(Math.round(value))}đ`;
const sold = (product, cycle) => Number(product.pricing.VND[cycle]) > 0;
const isHanoi = (product) => /\bHN\b/.test(product.name);
const packages = (products, hanoi) =>
  products.filter(
    (product) => !/custom/i.test(product.name) && isHanoi(product) === hanoi,
  );
const checkout = (product, cycle) =>
  `${product.product_url}${product.product_url.includes("?") ? "&" : "?"}billingcycle=${cycle}`;
const soldOut = (product) =>
  String(product.stockcontrol) === "true" && Number(product.stocklevel) <= 0;
/** Cheapest HCM package in stock at the shortest cycle it is sold for. */
const from = (products) =>
  Math.min(
    ...packages(products, false)
      .filter((product) => !soldOut(product))
      .map((product) => {
        const [cycle, months] = cycles.find(([key]) => sold(product, key));
        return Number(product.pricing.VND[cycle]) / months;
      }),
  );

const feed = Object.fromEntries(
  await Promise.all(
    lines.map(async ([key, gid]) => {
      const response = await fetch(
        `https://support.interdata.vn/packages.php?gid=${gid}`,
        { signal: AbortSignal.timeout(20000) },
      );
      return [key, (await response.json()).products];
    }),
  ),
);
const cheapest = vnd(Math.min(...Object.values(feed).map(from)));
const { shown, more } = buildVpsFaqs(
  Object.fromEntries(
    Object.entries(feed).map(([key, products]) => [
      key,
      parseVpsPlans(
        products.map((item) => ({ ...item, soldOut: soldOut(item) })),
      ),
    ]),
  ),
);
const faqs = [...shown, ...more];
expect(faqs).toHaveLength(data.faq.items.length + 3);
expect(shown).toHaveLength(5);
for (const { question, answer } of faqs)
  if (!/hoàn tiền/.test(question))
    expect(
      answer.replace(/<[^>]*>/g, "").match(/[.!?](?=\s|$)/g).length -
        (answer.includes("TP. ") ? 1 : 0),
      question,
    ).toBeLessThanOrEqual(3);
const seo = thueVpsSeo(Math.min(...Object.values(feed).map(from)));

const browser = await chromium.launch();
const results = [];
/** GTM is blocked so that test visits and clicks never reach live reports. */
async function openContext(options) {
  const context = await browser.newContext(options);
  await context.route("https://www.googletagmanager.com/**", (route) =>
    route.abort(),
  );
  return context;
}
try {
  const context = await openContext({
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  const submissions = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (
      request.method() === "POST" &&
      new URL(request.url()).hostname === "support.interdata.vn"
    )
      submissions.push(request.url());
  });
  const response = await page.goto(`${base}/thue-vps/`, {
    waitUntil: "domcontentloaded",
  });
  expect(response.status()).toBe(200);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("header.site-header")).toHaveCount(1);
  await expect(page.locator("footer.footer")).toHaveCount(1);
  await expect(page).toHaveTitle(seo.title);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    seo.description,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://interdata.vn/thue-vps/",
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "index, follow",
  );
  expect(
    await page
      .locator("body")
      .evaluate((node) => getComputedStyle(node).fontFamily),
  ).toContain("Be Vietnam Pro");
  const schemas = await readSchemaNodes(page);
  const faqSchema = schemas.find((schema) => schema["@type"] === "FAQPage");
  expect(
    faqSchema.mainEntity.map((item) => ({
      question: item.name,
      answer: item.acceptedAnswer.text,
    })),
  ).toEqual(faqs);
  expect(schemas.some((node) => node["@type"] === "BreadcrumbList")).toBe(true);
  // Closed answers must be in the page and match the structured data.
  expect(await page.locator("#cau-hoi details h3").allTextContents()).toEqual(
    faqs.map((item) => item.question),
  );
  expect(
    await page
      .locator("#cau-hoi details:has(> summary h3) > div")
      .evaluateAll((nodes) => nodes.map((node) => node.textContent)),
  ).toEqual(
    await page.evaluate(
      (answers) =>
        answers.map((answer) => {
          const node = document.createElement("div");
          node.innerHTML = answer;
          return node.textContent;
        }),
      faqs.map((item) => item.answer),
    ),
  );
  expect(
    await page
      .locator("main a[href^='#']")
      .evaluateAll((nodes) =>
        nodes
          .map((node) => node.getAttribute("href"))
          .filter((href) => !document.getElementById(href.slice(1))),
      ),
  ).toEqual([]);
  for (const href of [
    ...lines.flatMap((line) => line[3] ?? []),
    "/vps-n8n/",
    "/vps-vibe-coding/",
    "/cloud-server/",
    "/canhme/",
    "/blog/vps-la-gi/",
    "/blog/cau-hinh-vps-de-chay-website/",
    "/blog/cach-dang-nhap-vps-tren-may-tinh/",
  ]) {
    await expect(page.locator(`main a[href="${href}"]`)).not.toHaveCount(0);
    expect((await page.request.get(`${base}${href}`)).status()).toBe(200);
  }

  const api = {};
  for (const gid of [
    100,
    ...data.pricing.services.map((service) => service.gid),
  ]) {
    const live = await fetch(
      `https://support.interdata.vn/packages.php?gid=${gid}`,
      { signal: AbortSignal.timeout(20000) },
    ).then((response) => response.json());
    const localResponse = await page.request.get(
      `${base}/api/vps-pricing/?gid=${gid}`,
    );
    expect(localResponse.status()).toBe(200);
    const local = await localResponse.json();
    expect(
      local.products.map((product) => [
        product.pid,
        product.name,
        product.product_url,
        product.description,
      ]),
    ).toEqual(
      live.products.map((product) => [
        product.pid,
        product.name,
        product.product_url,
        product.description,
      ]),
    );
    for (const product of local.products)
      for (const cycle of [
        "monthly",
        "quarterly",
        "semiannually",
        "annually",
        "biennially",
        "triennially",
      ])
        expect(product.pricing.VND[cycle]).toBe(
          live.products.find((item) => item.pid === product.pid).pricing.VND[
            cycle
          ],
        );
    // Stock comes from the feed, so the page is checked against its source.
    api[gid] = local.products.map((product) => {
      const { stockcontrol, stocklevel } = live.products.find(
        (item) => item.pid === product.pid,
      );
      return { ...product, stockcontrol, stocklevel };
    });
    console.log(
      `PASS live API gid=${gid}: ${local.products.length} products, prices and checkout URLs`,
    );
  }
  expect(
    (await page.request.get(`${base}/api/vps-pricing/?gid=99999`)).status(),
  ).toBe(400);

  // Headline prices.
  const lowest = Object.fromEntries(
    lines.map(([key, gid]) => [key, from(api[gid])]),
  );
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText(
    `Thuê VPS Việt Nam giá rẻ từ ${cheapest}/tháng`,
  );
  await expect(
    page.locator('section[aria-labelledby="vps-cta-title"] p'),
  ).toContainText(`Từ ${cheapest}/tháng`);
  const pricing = page.locator("#pricing");
  const current = pricing.locator("[data-line-plans]:not([hidden])");
  for (const [key] of lines)
    await expect(pricing.locator(`[data-line="${key}"]`)).toContainText(
      `Từ ${vnd(lowest[key])}/tháng`,
    );

  // Default choice, then every line, location, cycle and package.
  await expect(pricing.locator('[data-line="amd"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(pricing.locator('[data-months="12"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await pricing.getByRole("button", { name: /^Xem cấu hình lớn hơn/ }).click();
  const bar = page.locator("[data-sticky-register]");
  let prices = 0;
  for (const [key, gid, name] of lines) {
    await pricing.locator(`[data-line="${key}"]`).click();
    const hasHanoi = packages(api[gid], true).length > 0;
    expect(hasHanoi).toBe(["platinum", "gold"].includes(key));
    await expect(pricing.locator("[data-location]")).toHaveCount(
      hasHanoi ? 2 : 0,
    );
    if (hasHanoi) {
      // HCM by default, and again after a line without Hanoi packages.
      await expect(pricing.locator('[data-location="hcm"]')).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await pricing.locator('[data-location="hcm"]').click();
    }
    for (const hanoi of hasHanoi ? [false, true] : [false]) {
      if (hanoi) await pricing.locator('[data-location="hn"]').click();
      const list = packages(api[gid], hanoi);
      const offered = cycles.filter(([cycle]) =>
        list.some((product) => sold(product, cycle)),
      );
      expect(
        await pricing
          .locator("[data-months]")
          .evaluateAll((nodes) =>
            nodes.map((node) => Number(node.dataset.months)),
          ),
      ).toEqual(offered.map(([, months]) => months));
      for (const [cycle, months] of offered) {
        const button = pricing.locator(`[data-months="${months}"]`);
        await button.click();
        await expect(button).toHaveAttribute("aria-pressed", "true");
        // The badge is the smallest discount among the packages of the list.
        const discounts = list
          .filter((product) => sold(product, cycle))
          .map((product) =>
            sold(product, "monthly")
              ? 100 -
                (Number(product.pricing.VND[cycle]) * 100) /
                  (Number(product.pricing.VND.monthly) * months)
              : 0,
          );
        const discount = Math.round(Math.min(...discounts));
        expect((await button.innerText()).replace(/\s+/g, " ").trim()).toBe(
          discount > 0 ? `${months} tháng −${discount}%` : `${months} tháng`,
        );
        const shown = await current.locator("[data-pid]").evaluateAll((nodes) =>
          nodes.map((node) => ({
            pid: Number(node.dataset.pid),
            text: node.textContent,
            price: node.querySelector("strong").textContent,
            href: node.querySelector("a").getAttribute("href"),
            button: node.querySelector("a").textContent,
          })),
        );
        expect(shown.map((item) => item.pid)).toEqual(
          list.map((product) => product.pid),
        );
        list.forEach((product, index) => {
          const total = Number(product.pricing.VND[cycle]);
          const saving = Number(product.pricing.VND.monthly) * months - total;
          const item = shown[index];
          const label = `${product.name}, ${months} tháng`;
          prices++;
          if (!sold(product, cycle)) {
            expect(item.price, label).toBe("Liên hệ");
            expect(item.href, label).toBe(zalo);
            return;
          }
          expect(item.price, label).toBe(vnd(total / months));
          expect(item.href, label).toBe(
            soldOut(product) ? zalo : checkout(product, cycle),
          );
          expect(item.button, label).toContain(
            soldOut(product) ? "Hết hàng, liên hệ" : "Đăng ký",
          );
          expect(item.text, label).toContain(
            months === 1
              ? "Thanh toán từng tháng"
              : `Trả ${vnd(total)} cho ${months} tháng`,
          );
          expect(item.text.includes("Rẻ hơn"), label).toBe(
            index < 4 && sold(product, "monthly") && saving > 0,
          );
          if (item.text.includes("Rẻ hơn"))
            expect(item.text, label).toContain(`Rẻ hơn ${vnd(saving)}`);
        });
        // The mobile bar follows the popular package of this choice.
        await expect(bar.locator("a")).toHaveAttribute(
          "href",
          soldOut(list[2]) ? zalo : checkout(list[2], cycle),
        );
        expect(await bar.textContent()).toContain(
          `Gói phổ biến ${name}${hanoi ? ", Hà Nội" : ""}`,
        );
      }
    }
  }
  console.log(`PASS ${prices} package prices, totals and checkout URLs`);

  // An unsold cycle falls back to the shortest one of the new choice.
  await pricing.locator('[data-line="platinum"]').click();
  await pricing.locator('[data-location="hcm"]').click();
  await pricing.locator('[data-months="1"]').click();
  await pricing.locator('[data-location="hn"]').click();
  await expect(pricing.locator('[data-months="3"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(current).not.toContainText("Rẻ hơn");
  // The location is kept when the next line has Hanoi packages too.
  await pricing.locator('[data-line="gold"]').click();
  await expect(pricing.locator('[data-location="hn"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await pricing.locator('[data-line="amd"]').click();
  await pricing.locator('[data-months="1"]').click();
  await pricing.locator('[data-line="gold"]').click();
  await expect(pricing.locator('[data-location="hcm"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(pricing.locator('[data-months="3"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // Hero suggestions use monthly HCM prices, even after choosing Hanoi.
  await pricing.locator('[data-location="hn"]').click();
  const hero = page.locator('section[aria-labelledby="vps-title"]');
  for (const [label, key, specs] of [
    ["Website, WordPress", "linux", [2, 2, 30]],
    ["Bán hàng, database", "amd", [2, 4, 50]],
    ["n8n, bot, Docker", "linux", [2, 4, 50]],
    ["CRM, ERP nội bộ", "platinum", [4, 8, 80]],
  ]) {
    const [, gid, name] = lines.find((line) => line[0] === key);
    const product = packages(api[gid], false).find((item) => {
      const text = item.description.replace(/<[^>]*>/g, "");
      return (
        new RegExp(`(^|\\D)${specs[0]} vCPU`).test(text) &&
        new RegExp(`(^|\\D)${specs[1]} GB RAM`).test(text) &&
        new RegExp(`(^|\\D)${specs[2]} GB (SSD|NVMe)`).test(text)
      );
    });
    await hero.getByRole("button", { name: label }).click();
    const suggestion = hero.locator("[aria-live] > div:not([hidden])");
    await expect(suggestion).toHaveCount(1);
    await expect(suggestion).toContainText(`${name} ${specs[1]} GB RAM`);
    await expect(suggestion).toContainText(
      `${vnd(product.pricing.VND.monthly)}/tháng`,
    );
    const register = hero.getByRole("link", { name: /^Đăng ký gói này/ });
    await expect(register).toHaveAttribute(
      "href",
      checkout(product, "monthly"),
    );
    await expect(bar.locator("a")).toHaveAttribute(
      "href",
      checkout(product, "monthly"),
    );
    await hero.getByRole("link", { name: `Xem các gói ${name} khác` }).click();
    await expect(pricing.locator(`[data-line="${key}"]`)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    if (key === "platinum")
      await expect(pricing.locator('[data-location="hcm"]')).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    await expect(pricing.locator("h2")).toBeInViewport();
  }

  // Order and contact clicks reach GTM; the links themselves are not followed.
  await pricing.locator('[data-line="amd"]').click();
  await pricing.locator('[data-months="12"]').click();
  const sent = await page.evaluate(() => {
    const before = window.dataLayer?.length ?? 0;
    const stop = (event) => event.preventDefault();
    window.addEventListener("click", stop);
    for (const selector of [
      "#pricing [data-line-plans]:not([hidden]) article a",
      'section[aria-labelledby="vps-title"] div:not([hidden]) > a[data-order-plan]',
      "[data-sticky-register] a",
      'section[aria-labelledby="vps-title"] a[href^="https://m.me"]',
      '#cau-hoi a[href^="https://zalo.me"]',
      '#cau-hoi a[href^="tel:"]',
      '[data-floating-contact] a[href^="https://zalo.me"]',
      '[data-floating-contact] a[href^="tel:"]',
      "[data-floating-contact] a[href='#dau-trang']",
    ])
      document.querySelector(selector).click();
    window.removeEventListener("click", stop);
    return window.dataLayer
      .slice(before)
      .filter((entry) => String(entry.event).startsWith("vps_"));
  });
  expect(sent).toEqual([
    {
      event: "vps_order_click",
      plan: "VPS AMD 1 vCPU, 1 GB RAM",
      billing_cycle: 12,
    },
    {
      event: "vps_order_click",
      plan: "VPS Platinum FPT 4 vCPU, 8 GB RAM",
      billing_cycle: 1,
    },
    {
      event: "vps_order_click",
      plan: "VPS AMD 2 vCPU, 2 GB RAM",
      billing_cycle: 12,
    },
    { event: "vps_contact_click", channel: "trial" },
    { event: "vps_contact_click", channel: "zalo" },
    { event: "vps_contact_click", channel: "phone" },
    { event: "vps_contact_click", channel: "zalo" },
    { event: "vps_contact_click", channel: "phone" },
  ]);
  console.log("PASS order and contact click events");

  // The Tab key never lands on a suggestion or plan that is not shown.
  await page.locator("h1").click();
  const focused = [];
  for (let step = 0; step < 80; step++) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const node = document.activeElement;
      return {
        shown: node.checkVisibility() && !node.closest("[hidden]"),
        order: node.dataset.orderPlan,
        done: !!node.closest('[aria-labelledby="vps-comparison-title"]'),
      };
    });
    if (stop.done) break;
    expect(stop.shown).toBe(true);
    if (stop.order) focused.push(stop.order);
  }
  expect(focused[0]).toBe("VPS Platinum FPT 4 vCPU, 8 GB RAM");
  expect(focused.slice(1).every((plan) => plan.startsWith("VPS AMD"))).toBe(
    true,
  );
  expect(focused.length).toBeGreaterThan(4);

  // Reviews, press, partners and FAQ.
  const track = page.getByRole("region", { name: "Đánh giá của khách hàng" });
  await expect(track.locator("figure")).toHaveCount(8);
  const next = page.getByRole("button", { name: "Đánh giá tiếp theo" });
  const previous = page.getByRole("button", { name: "Đánh giá trước" });
  await expect(previous).toBeDisabled();
  const atEnd = () =>
    track.evaluate(
      (node) => node.scrollLeft + node.clientWidth >= node.scrollWidth - 4,
    );
  for (let step = 0; step < 8 && !(await atEnd()); step++) {
    const before = await track.evaluate((node) => node.scrollLeft);
    await next.click();
    await expect
      .poll(() => track.evaluate((node) => node.scrollLeft))
      .toBeGreaterThan(before);
  }
  await expect(next).toBeDisabled();
  await expect(track.locator("figure").last()).toBeInViewport();
  await previous.click();
  await expect(next).toBeEnabled();
  const readMore = track.getByRole("button", { name: /^Xem đầy đủ/ });
  const long = await readMore.count();
  expect(long).toBeGreaterThan(0);
  await readMore.first().click();
  await expect(readMore).toHaveCount(long - 1);
  const press = page.getByRole("button", { name: "Xem tất cả 14 bài báo" });
  const articles = page
    .locator('section[aria-labelledby="reviews-title"] li a')
    .filter({ visible: true });
  await expect(articles).toHaveCount(6);
  await press.click();
  await expect(articles).toHaveCount(14);
  await page
    .getByRole("button", { name: "Thu gọn", exact: true })
    .last()
    .click();
  await expect(articles).toHaveCount(6);
  const partners = page.getByRole("region", { name: "Đối tác công nghệ" });
  await expect(partners.locator("ul").first().locator("li")).toHaveCount(20);
  expect(
    await partners.evaluate(
      (node) => getComputedStyle(node.firstElementChild).animationName,
    ),
  ).toBe("none");
  const questions = page.locator("#cau-hoi h3").filter({ visible: true });
  await expect(questions).toHaveCount(shown.length + 1); // And the help card.
  const all = page.locator("#cau-hoi summary", {
    hasText: `Xem tất cả ${faqs.length}`,
  });
  await all.focus();
  await page.keyboard.press("Enter");
  await expect(questions).toHaveCount(faqs.length + 1);
  await questions.nth(faqs.length - 1).click();
  await expect(page.getByText(/^Bạn có thể chuyển khoản/)).toBeVisible();
  expect(errors).toEqual([]);
  expect(submissions).toEqual([]);
  console.log("PASS suggestions, reviews, press, partners, FAQ");
  await context.close();

  // Layout and accessibility; one context per width, a few at a time.
  const checkWidth = async (width) => {
    const sized = await openContext({
      viewport: { width, height: 960 },
      reducedMotion: "reduce",
    });
    const view = await sized.newPage();
    await view.goto(`${base}/thue-vps/`);
    await view.evaluate(() => document.fonts.ready);
    // The price has its own line; the keywords are never split.
    const headline = await view.locator("h1").evaluate((node) => {
      // Text only: the box of the block span would count as another line.
      const lines = (target) => {
        const tops = new Set();
        const texts = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
        while (texts.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(texts.currentNode);
          for (const rect of range.getClientRects())
            if (rect.width) tops.add(Math.round(rect.top));
        }
        return tops.size;
      };
      return { total: lines(node), spans: [...node.children].map(lines) };
    });
    expect(headline.spans, `headline at ${width}px`).toEqual([1, 1, 1]);
    if (width >= 1024) expect(headline.total).toBe(2);
    const overflow = () =>
      view.evaluate(() => document.documentElement.scrollWidth);
    expect(await overflow()).toBeLessThanOrEqual(width);
    await view.locator('[data-line="platinum"]').click();
    await view.getByRole("button", { name: /^Xem cấu hình lớn hơn/ }).click();
    expect(await overflow()).toBeLessThanOrEqual(width);
    await view.locator('[data-location="hn"]').click();
    // Nothing may be cut off or overlap inside the rows and the mobile bar.
    expect(
      await view
        .locator("#pricing li[data-pid], [data-sticky-register]")
        .evaluateAll((nodes) =>
          nodes
            .filter((node) => {
              const boxes = [...node.children].map((child) =>
                child.getBoundingClientRect(),
              );
              return (
                node.scrollWidth > node.clientWidth + 1 ||
                [...node.children].some(
                  (child) => child.scrollWidth > child.clientWidth + 1,
                ) ||
                boxes.some((a, index) =>
                  boxes
                    .slice(index + 1)
                    .some(
                      (b) =>
                        a.left < b.right - 1 &&
                        b.left < a.right - 1 &&
                        a.top < b.bottom - 1 &&
                        b.top < a.bottom - 1,
                    ),
                )
              );
            })
            .map((node) => node.textContent),
        ),
      `clipped content at ${width}px`,
    ).toEqual([]);
    const small = await view
      .locator("main a:visible, main button:visible, main summary:visible")
      .evaluateAll((nodes) =>
        nodes
          .filter((node) => !node.closest("#cau-hoi details > div"))
          .map((node) => {
            const after = getComputedStyle(node, "::after");
            const extra =
              after.position === "absolute"
                ? -parseFloat(after.top) - parseFloat(after.bottom)
                : 0;
            return [
              node.textContent,
              node.getBoundingClientRect().height + (extra || 0),
            ];
          })
          .filter(([, height]) => height < 43.9),
      );
    expect(small, `touch targets at ${width}px`).toEqual([]);
    const audit = await new AxeBuilder({ page: view })
      .include("main")
      .analyze();
    expect(
      audit.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target }) => target),
      })),
      `accessibility at ${width}px`,
    ).toEqual([]);
    const sticky = view.locator("[data-sticky-register]");
    if (width > 640) await expect(sticky).toBeHidden();
    else {
      await expect(sticky).toBeInViewport();
      const box = await sticky.boundingBox();
      expect(Math.round(box.y + box.height)).toBe(960);
      const contact = await view
        .locator("[data-floating-contact]")
        .boundingBox();
      expect(contact.y + contact.height).toBeLessThanOrEqual(box.y);
      // The bar stops above the footer instead of covering it.
      await view.evaluate(() =>
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: "instant",
        }),
      );
      const end = await sticky.boundingBox();
      const footer = await view.locator("footer.footer").boundingBox();
      expect(end.y + end.height).toBeLessThanOrEqual(footer.y + 1);
    }
    for (const id of ["pricing", "cau-hoi"]) {
      await view
        .locator(`#${id}`)
        .evaluate((node) => node.scrollIntoView({ behavior: "instant" }));
      await view.screenshot({ path: `${directory}/${id}-${width}.png` });
    }
    await sized.close();
    results.push({ width, overflow: false, accessibilityViolations: 0 });
    console.log(`PASS viewport ${width}: layout, touch targets, accessibility`);
  };
  const widths = [320, 390, 768, 1024, 1440, 1920];
  for (let index = 0; index < widths.length; index += 3)
    await Promise.all(widths.slice(index, index + 3).map(checkWidth));

  // Prices and the first plans are in the server HTML.
  const plainContext = await openContext({ javaScriptEnabled: false });
  const plain = await plainContext.newPage();
  await plain.goto(`${base}/thue-vps/`);
  await expect(plain.locator("h1")).toContainText(cheapest);
  // Every line is there without a click, at its default location and cycle.
  const panels = await plain.locator("[data-line-plans]").evaluateAll((nodes) =>
    nodes.map((node) => ({
      hidden: node.hidden,
      plans: [...node.querySelectorAll("[data-pid]")].map((item) => [
        Number(item.dataset.pid),
        item.querySelector("strong").textContent,
      ]),
    })),
  );
  expect(panels).toEqual(
    lines.map(([key]) => ({
      hidden: key !== "amd",
      plans: packages(feed[key], false).map((product) => [
        product.pid,
        vnd(Number(product.pricing.VND.annually) / 12),
      ]),
    })),
  );
  const ids = await plain
    .locator("[id]")
    .evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  await expect(
    plain.getByText(faqs[0].question, { exact: true }),
  ).toBeVisible();
  await plainContext.close();
  await fs.writeFile(
    `${directory}/results.json`,
    JSON.stringify(
      {
        sourceContent: process.env.VPS_SKIP_SOURCE ? "skipped" : "passed",
        liveApiGroups: Object.keys(api),
        prices,
        viewports: results,
        errors,
        submissions,
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS VPS content, prices, interactions, no-JavaScript rendering",
  );
} finally {
  await browser.close();
}
