// Checks the homepage banner against a mocked price feed. Run `npm run build`
// first: every scenario starts the built site with its own empty cache.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { loadProjectModule } from "./load-project-typescript.mjs";

const root = process.cwd();
const store =
  "https://support.interdata.vn/index.php?rp=/store/platinum-performance-2026";
const plans = [
  {
    pid: 600,
    name: "Platinum Base",
    slug: "platinum-base",
    ram: 2,
    vcore: 2,
    nvme: 30,
    amount: 999000,
    price: "999.000đ",
    list: "2.853.600đ",
    saving: "1.854.600đ",
    monthly: "83.000đ",
  },
  {
    pid: 601,
    name: "Platinum Pro",
    slug: "platinum-pro",
    ram: 8,
    vcore: 4,
    nvme: 80,
    amount: 2599000,
    price: "2.599.000đ",
    list: "8.476.800đ",
    saving: "5.877.800đ",
    monthly: "217.000đ",
  },
  {
    pid: 602,
    name: "Platinum Ultra",
    slug: "platinum-ultra",
    ram: 16,
    vcore: 8,
    nvme: 160,
    amount: 5679000,
    price: "5.679.000đ",
    list: "17.232.000đ",
    saving: "11.553.000đ",
    monthly: "473.000đ",
  },
  {
    pid: 603,
    name: "Platinum Turbo",
    slug: "platinum-turbo",
    ram: 32,
    vcore: 16,
    nvme: 200,
    amount: 11899000,
    price: "11.899.000đ",
    list: "33.997.100đ",
    saving: "22.098.100đ",
    monthly: "992.000đ",
  },
];
const orderUrl = ({ slug }) => `${store}/${slug}&billingcycle=annually`;

/** Feed body where the listed plans have no stock left. */
const feed = (
  soldOut = [],
  stock = { stockcontrol: "true", stocklevel: 3 },
) => ({
  success: true,
  products: plans.map(({ pid, slug, amount, name }) => ({
    pid,
    gid: 109,
    name: name.toUpperCase(),
    slug,
    description: "",
    product_url: `${store}/${slug}`,
    ...stock,
    ...(soldOut.includes(pid) ? { stockcontrol: "true", stocklevel: 0 } : {}),
    pricing: { VND: { annually: `${amount}.00` } },
  })),
});
const allPids = plans.map(({ pid }) => pid);

/* Price loading, without a browser */

async function verifyPriceLoading() {
  const { getPromotionPlans } = loadProjectModule(
    "src/lib/home-promotion-pricing.ts",
  );
  const realFetch = globalThis.fetch;
  const respond = (body, status = 200) => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify(body), { status });
  };
  const amounts = async () =>
    (await getPromotionPlans()).map(({ offer }) => offer?.amount ?? null);
  const stock = async () =>
    (await getPromotionPlans()).map(({ available }) => available);
  const known = plans.map(({ amount }) => amount);
  try {
    respond({}, 500);
    assert.deepEqual(await amounts(), [null, null, null, null]);
    assert.deepEqual(await stock(), [true, true, true, true]);

    respond(feed());
    assert.deepEqual(await amounts(), known);

    // Unusable answers keep the last known prices.
    respond({}, 500);
    assert.deepEqual(await amounts(), known);
    respond({ success: false });
    assert.deepEqual(await amounts(), known);
    respond({ success: true, products: [] });
    assert.deepEqual(await amounts(), known);
    globalThis.fetch = () => new Promise(() => {});
    const start = performance.now();
    assert.deepEqual(await amounts(), known);
    const waited = performance.now() - start;
    assert.ok(waited > 2500 && waited < 3500, `waited ${waited}ms`);

    for (const unlimited of [
      {},
      { stockcontrol: "true" },
      { stockcontrol: "true", stocklevel: null },
      { stockcontrol: "false", stocklevel: 0 },
      { stocklevel: 0 },
    ]) {
      respond(feed([], unlimited));
      assert.deepEqual(await stock(), [true, true, true, true]);
    }
    for (const stockcontrol of [true, "true", "on"]) {
      respond(feed([], { stockcontrol, stocklevel: "0" }));
      assert.deepEqual(await stock(), [false, false, false, false]);
    }
  } finally {
    globalThis.fetch = realFetch;
  }
}

/* The built site, one server per scenario */

const answers = { "/recovers": () => ({ status: 500, body: {} }) };
const feedServer = http.createServer((request, response) => {
  const { status = 200, body } = answers[request.url]();
  if (!body) return; // Never answers.
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(body));
});
const servers = [];
const links = [];
const temp = await fs.mkdtemp(path.join(os.tmpdir(), "promotions-"));

const freePort = () =>
  new Promise((resolve) => {
    const probe = http.createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });

/** Shares the build but not its cache, so mocked prices never reach it. */
async function createSite(name) {
  const site = path.join(temp, name);
  await fs.mkdir(path.join(site, ".next"), { recursive: true });
  const link = async (item) => {
    const target = path.join(site, item);
    await fs.symlink(path.join(root, item), target, "junction");
    links.push(target);
  };
  await link("node_modules");
  await link("public");
  for (const file of ["package.json", "next.config.ts"])
    await fs.copyFile(path.join(root, file), path.join(site, file));
  for (const entry of await fs.readdir(path.join(root, ".next"), {
    withFileTypes: true,
  })) {
    if (["cache", "dev"].includes(entry.name)) continue;
    const item = path.join(".next", entry.name);
    if (entry.isDirectory()) await link(item);
    else await fs.copyFile(path.join(root, item), path.join(site, item));
  }
  return site;
}

async function startSite(name, answer) {
  answers[`/${name}`] ??= answer;
  const [site, port] = await Promise.all([createSite(name), freePort()]);
  const child = spawn(
    process.execPath,
    [
      path.join(root, "node_modules/next/dist/bin/next"),
      "start",
      site,
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      cwd: site,
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        NODE_OPTIONS: `--import ${pathToFileURL(path.join(root, "scripts/promotion-feed-mock.mjs"))}`,
        PROMOTION_FEED_URL: `http://127.0.0.1:${feedServer.address().port}/${name}`,
      },
    },
  );
  servers.push(child);
  let output = "";
  await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`${name} did not start\n${output}`)),
      30_000,
    );
    const read = (chunk) => {
      output += chunk;
      if (!/Ready in/.test(output)) return;
      clearTimeout(timer);
      resolve();
    };
    child.stdout.on("data", read);
    child.stderr.on("data", read);
    child.on("exit", () => reject(new Error(`${name} stopped\n${output}`)));
  });
  return `http://127.0.0.1:${port}/`;
}

async function openPage(
  base,
  { viewport = { width: 1440, height: 900 }, ...options } = {},
) {
  const context = await browser.newContext({
    reducedMotion: "reduce",
    viewport,
    ...options,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (/hydrat/i.test(message.text())) errors.push(message.text());
  });
  await page.route(/googletagmanager\.com/, (route) => route.abort());
  await page.addInitScript(() => (window.dataLayer = []));
  await page.goto(base, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  return { context, page, errors, banner: page.locator("#uu-dai") };
}

const option = (banner, { ram }) =>
  banner.getByRole("button", { name: `${ram} GB`, exact: false }).filter({
    has: banner.page().getByText(`${ram} GB`, { exact: true }),
  });
const promoEvents = (page) =>
  page.evaluate(() =>
    window.dataLayer.filter(({ event }) => String(event).startsWith("promo_")),
  );

async function expectPlan(banner, plan) {
  await expect(option(banner, plan)).toHaveAttribute("aria-pressed", "true");
  await expect(banner.locator('[aria-pressed="true"]')).toHaveCount(1);
  await expect(banner.locator("[aria-live]")).toHaveText(
    `Giá niêm yết ${plan.list}Rẻ hơn ${plan.saving}${plan.price}/năm${plan.nvme} GB NVMe, khoảng ${plan.monthly}/tháng`,
  );
  await expect(
    banner.getByRole("link", { name: `Đăng ký gói ${plan.ram} GB` }),
  ).toHaveAttribute("href", orderUrl(plan));
}

/** Text that is cut off, collides, or widens the page. */
const findProblems = (section) => {
  const problems = [];
  if (
    document.documentElement.scrollWidth > document.documentElement.clientWidth
  )
    problems.push("page overflows");
  const textBox = (element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect();
  };
  const visible = (element) => element.getClientRects().length > 0;
  const card = section.querySelector("[aria-live]").parentElement;
  const cardBox = card.getBoundingClientRect();
  const stacked = innerWidth < 960;
  for (const element of section.querySelectorAll(
    "h2, p, button, a, [aria-live] > *",
  )) {
    if (!visible(element)) continue;
    if (element.scrollWidth > element.clientWidth + 1 && element.clientWidth)
      problems.push(`overflows: ${element.textContent}`);
    const box = textBox(element);
    if (
      !stacked &&
      !card.contains(element) &&
      box.bottom > cardBox.top &&
      box.top < cardBox.bottom &&
      box.right > cardBox.left - 20
    )
      problems.push(`too close to the price card: ${element.textContent}`);
  }
  const summary = [...section.querySelectorAll("[aria-live] > *")];
  for (const line of summary) {
    if (textBox(line).right > cardBox.right - 15)
      problems.push(`leaves the price card: ${line.textContent}`);
    const [first, second] = line.children;
    if (
      second &&
      first.getBoundingClientRect().right > second.getBoundingClientRect().left
    )
      problems.push(`collides: ${line.textContent}`);
  }
  // Links in the lower strip must stay on one line each on wide screens.
  if (innerWidth >= 640)
    for (const link of section.querySelectorAll("a[href^='/canhme/']"))
      if (!card.contains(link) && link.getBoundingClientRect().height > 30)
        problems.push(`wraps: ${link.textContent}`);
  return problems;
};

async function verifyLayout(base, width) {
  const { context, page, errors, banner } = await openPage(base, {
    viewport: { width, height: 900 },
  });
  // Headless Chromium hides scrollbars; reserve the 15px that Windows takes.
  if (width >= 768)
    await page.addStyleTag({ content: "body { margin-right: 15px }" });
  await banner.scrollIntoViewIfNeeded();
  let height;
  for (const plan of [...plans].reverse()) {
    await option(banner, plan).click();
    await expectPlan(banner, plan);
    expect(await banner.evaluate(findProblems)).toEqual([]);
    const box = await banner.boundingBox();
    height ??= box.height;
    expect(box.height, "height changes with the plan").toBe(height);
  }
  const container = await banner.evaluate((element) => element.clientWidth);
  await expect(banner.locator("img")).toBeVisible({
    visible: container >= 1248,
  });
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.activeElement.blur());
  await banner.screenshot({ path: `artifacts/promotions-${width}.png` });
  const { violations } = await new AxeBuilder({ page })
    .include("#uu-dai")
    .analyze();
  expect(violations).toEqual([]);
  expect(errors).toEqual([]);
  await context.close();
}

async function verifyServerHtml(base) {
  // Warm the cache, then read the page the way a browser without scripts does.
  await (await fetch(base)).text();
  const { context, banner } = await openPage(base, {
    javaScriptEnabled: false,
  }).catch(() => ({}));
  if (!banner) throw new Error("Page did not open without JavaScript");
  await expect(banner.getByRole("heading", { level: 2 })).toHaveText(
    "Bạn cần VPS bao nhiêu RAM?",
  );
  await expectPlan(banner, plans[0]);
  await expect(banner).not.toContainText(/THANKS26|50%/);
  await context.close();
}

async function verifyKeyboardAndTracking(base) {
  const { context, page, errors, banner } = await openPage(base);
  await page.evaluate(() =>
    document.addEventListener("click", (event) => event.preventDefault(), true),
  );
  const expected = [];
  const payload = (event, { name, ram, amount }) => ({
    event,
    promo_plan: name,
    promo_ram: ram,
    promo_price: amount,
    page_path: "/",
  });
  for (const plan of [plans[1], plans[2], plans[3], plans[0]]) {
    await option(banner, plan).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter"); // Choosing it again is not an event.
    expected.push(payload("promo_select_plan", plan));
    await expectPlan(banner, plan);
    await banner.getByRole("link", { name: /^Đăng ký gói/ }).click();
    expected.push(payload("promo_plan_click", plan));
  }
  const offers = [
    ["Mua 2 VPS tặng 1", ", giảm thêm 35% định kỳ", "/canhme/#mua-2-tang-1"],
    [
      "Dedicated Server 2.990.000đ/tháng",
      ", thuê từ 2 năm",
      "/canhme/#canhme-deal-96",
    ],
  ];
  for (const [name, detail, href] of offers) {
    const link = banner.getByRole("link", { name: name + detail });
    await expect(link).toHaveAttribute("href", href);
    await link.click();
    expected.push({
      event: "promo_offer_click",
      promo_offer: name,
      page_path: "/",
    });
  }
  await expect(
    banner.getByRole("link", { name: "Xem tất cả ưu đãi" }),
  ).toHaveAttribute("href", "/canhme/");
  expect(await promoEvents(page)).toEqual(expected);

  // Every control is reachable with a visible focus ring.
  await option(banner, plans[0]).focus();
  await page.keyboard.press("Enter"); // Leaves mouse mode; already selected.
  for (let index = 0; index < 8; index++) {
    const ring = await page.evaluate(() => {
      const { outlineStyle, outlineWidth } = getComputedStyle(
        document.activeElement,
      );
      return [
        Boolean(document.activeElement.closest("#uu-dai")),
        outlineStyle,
        outlineWidth,
      ];
    });
    expect(ring).toEqual([true, "solid", "3px"]);
    await page.keyboard.press("Tab");
  }
  expect(errors).toEqual([]);
  await context.close();
}

async function expectNoPrice(banner) {
  await expect(
    banner.getByRole("link", { name: "Xem giá tại Canh Me" }),
  ).toHaveAttribute("href", "/canhme/");
  await expect(banner.locator("[aria-live]")).not.toContainText("đ");
  await expect(banner.getByRole("button", { disabled: false })).toHaveCount(4);
}

async function verifyRecovery(base) {
  const failed = await openPage(base, {
    viewport: { width: 375, height: 800 },
  });
  await expectNoPrice(failed.banner);
  expect(await failed.banner.evaluate(findProblems)).toEqual([]);
  await failed.banner.screenshot({ path: "artifacts/promotions-no-price.png" });
  expect(failed.errors).toEqual([]);
  await failed.context.close();

  answers["/recovers"] = () => ({ body: feed() });
  const recovered = await openPage(base);
  await expectPlan(recovered.banner, plans[0]);
  await recovered.context.close();

  // The feed fails again: the prices stay.
  answers["/recovers"] = () => ({ status: 500, body: {} });
  const again = await openPage(base);
  await expectPlan(again.banner, plans[0]);
  await again.context.close();
}

async function verifySlowFeed(base) {
  // The first request to a new server also loads its modules.
  await (await fetch(base)).text();
  const start = performance.now();
  const response = await fetch(base);
  let html = "";
  let restAt;
  const decoder = new TextDecoder();
  for await (const chunk of response.body) {
    html += decoder.decode(chunk, { stream: true });
    if (!restAt && html.includes('id="dich-vu"') && html.includes("<footer"))
      restAt = performance.now() - start;
  }
  const total = performance.now() - start;
  expect(restAt, "rest of the page").toBeLessThan(1000);
  expect(total, "whole response").toBeGreaterThan(2500);
  expect(total, "whole response").toBeLessThan(5000);
  console.log(
    `     rest of page ${Math.round(restAt)}ms, banner ${Math.round(total)}ms`,
  );
  const { context, errors, banner } = await openPage(base);
  await expectNoPrice(banner);
  expect(errors).toEqual([]);
  await context.close();
}

async function verifySoldOut(base) {
  const { context, page, errors, banner } = await openPage(base, {
    viewport: { width: 320, height: 800 },
  });
  // 2 GB is gone, so the smallest plan in stock is chosen.
  await expectPlan(banner, plans[1]);
  const gone = option(banner, plans[0]);
  await expect(gone).toBeDisabled();
  await expect(gone).toHaveText("2 GBTạm hết");
  await expect(gone).toHaveAttribute("aria-pressed", "false");
  await gone.click({ force: true });
  await expectPlan(banner, plans[1]);
  expect(await promoEvents(page)).toEqual([]);
  expect(await banner.evaluate(findProblems)).toEqual([]);
  await banner.screenshot({ path: "artifacts/promotions-one-sold-out.png" });
  expect(errors).toEqual([]);
  await context.close();
}

async function verifyAllSoldOut(base) {
  const { context, errors, banner } = await openPage(base);
  await expect(banner.getByText("Tạm hết", { exact: true })).toHaveCount(4);
  await expect(banner.getByRole("button", { disabled: true })).toHaveCount(4);
  await expect(banner.locator('[aria-pressed="true"]')).toHaveCount(0);
  await expect(banner.locator("[aria-live]")).not.toContainText("đ/");
  await expect(
    banner.getByRole("link", { name: "Xem ưu đãi khác" }),
  ).toHaveAttribute("href", "/canhme/");
  await expect(banner.getByRole("link", { name: /Đăng ký/ })).toHaveCount(0);
  expect(await banner.evaluate(findProblems)).toEqual([]);
  await banner.screenshot({ path: "artifacts/promotions-all-sold-out.png" });
  expect(errors).toEqual([]);
  await context.close();
}

await fs.mkdir("artifacts", { recursive: true });
await new Promise((resolve) => feedServer.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch({ headless: true });
const failures = [];
async function run(name, check) {
  try {
    await check();
    console.log(`PASS ${name}`);
  } catch (error) {
    failures.push(name);
    console.error(`FAIL ${name}\n${error.message}`);
  }
}

try {
  await run("price loading", verifyPriceLoading);
  const [normal, recovers, slow, oneGone, allGone] = await Promise.all([
    startSite("normal", () => ({ body: feed() })),
    startSite("recovers"),
    startSite("slow", () => ({})),
    startSite("one-sold-out", () => ({ body: feed([600]) })),
    startSite("all-sold-out", () => ({ body: feed(allPids) })),
  ]);
  // Timing matters here, so nothing else runs alongside it.
  await run("slow feed", () => verifySlowFeed(slow));
  await run("server HTML", () => verifyServerHtml(normal));
  const queue = [
    ["feed fails and recovers", () => verifyRecovery(recovers)],
    ["one plan sold out", () => verifySoldOut(oneGone)],
    ["all plans sold out", () => verifyAllSoldOut(allGone)],
    ["keyboard and tracking", () => verifyKeyboardAndTracking(normal)],
    ...[
      320, 359, 360, 375, 639, 640, 768, 960, 1024, 1200, 1343, 1359, 1440,
    ].map((width) => [`layout ${width}px`, () => verifyLayout(normal, width)]),
  ];
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift())
      await run(...next);
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
} finally {
  await browser.close();
  feedServer.closeAllConnections();
  feedServer.close();
  await Promise.all(
    servers.map(
      (child) =>
        child.exitCode !== null ||
        new Promise((resolve) => {
          child.once("exit", resolve);
          child.kill();
        }),
    ),
  );
  // Drop the links first so that removing the folder cannot follow them.
  for (const link of links) await fs.unlink(link);
  await fs.rm(temp, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 200,
  });
}
if (failures.length) process.exitCode = 1;
