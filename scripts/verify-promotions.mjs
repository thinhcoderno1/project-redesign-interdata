import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs/promises";
import { loadProjectModule } from "./load-project-typescript.mjs";

const base = process.env.TEST_BASE_URL || "http://localhost:3100";
const { discountLabel, homePromotionCampaign, homePromotionOffers } =
  loadProjectModule("src/data/home-promotion.ts");
const { codes, endsAt, plansHref } = homePromotionCampaign;
// 3 days, 14 hours, 2 minutes and a few seconds before the deadline.
const activeTime = endsAt - ((3 * 24 + 14) * 60 + 2) * 60_000 - 5_000;

expect(discountLabel(50)).toBe("Giảm 50%");
expect(discountLabel(51)).toBe("Tiết kiệm 51%");

await fs.mkdir("artifacts", { recursive: true });
const browser = await chromium.launch({ headless: true });

async function openPage({ time, clipboard = "allow", ...options }) {
  const context = await browser.newContext({
    reducedMotion: "reduce",
    ...options,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (/hydrat/i.test(message.text())) errors.push(message.text());
  });
  await page.route(/googletagmanager\.com/, (route) => route.abort());
  await page.clock.install({ time });
  await page.addInitScript((mode) => {
    window.dataLayer = [];
    window.copied = [];
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          if (mode === "deny") throw new Error("denied");
          window.copied.push(text);
        },
      },
    });
  }, clipboard);
  await page.goto(base, { waitUntil: "domcontentloaded" });
  return { context, page, errors, root: page.locator("#uu-dai") };
}

const promoEvents = (page) =>
  page.evaluate(() =>
    window.dataLayer
      .filter((item) => String(item.event).startsWith("promo_"))
      .map(({ event, promo_code, promo_offer }) => [
        event,
        promo_code ?? promo_offer,
      ]),
  );

async function verifyLayout(width) {
  const { context, page, errors, root } = await openPage({
    time: activeTime,
    viewport: { width, height: 960 },
  });
  await expect(root.getByRole("timer").getByRole("img")).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  await root.scrollIntoViewIfNeeded();
  await expect(root.getByRole("listitem")).toHaveCount(
    homePromotionOffers.length,
  );
  for (const offer of homePromotionOffers) {
    const link = root.getByRole("link", { name: offer.name });
    await expect(link).toHaveAttribute("href", offer.href);
    await expect(link).toContainText(discountLabel(offer.percent));
    await expect(link).toContainText(offer.price);
  }
  const findProblems = (section) => {
    const card = section.firstElementChild.getBoundingClientRect();
    const problems = [];
    if (document.documentElement.scrollWidth > innerWidth)
      problems.push("page overflows");
    for (const el of section.querySelectorAll("h2, button, p, a, a > span")) {
      if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth)
        problems.push(`${el.tagName} overflows: ${el.textContent}`);
      const box = el.getBoundingClientRect();
      if (!el.closest("ul") && (box.left < card.left || box.right > card.right))
        problems.push(`${el.tagName} leaves the card: ${el.textContent}`);
    }
    const title = section.querySelector("h2 br").parentElement;
    // The reference design also wraps the title on the narrowest phones.
    if (innerWidth >= 360 && title.getClientRects()[0].height > 65)
      problems.push("title wraps");
    return problems;
  };
  for (const { percent, term } of [...codes].reverse()) {
    await root.getByRole("button", { name: `${percent}% ${term}` }).click();
    expect(await root.evaluate(findProblems)).toEqual([]);
  }
  // Tabbing through the offers must bring each whole card into view.
  await root.getByRole("button", { name: /^Lấy mã/ }).focus();
  for (const { name } of homePromotionOffers) {
    await page.keyboard.press("Tab");
    const link = root.getByRole("link", { name });
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport({ ratio: 0.95 });
  }
  await root.getByRole("list").evaluate((list) => {
    list.scrollLeft = 0;
    document.activeElement.blur();
  });
  await root.screenshot({ path: `artifacts/promotions-${width}.png` });
  const { violations } = await new AxeBuilder({ page })
    .include("#uu-dai")
    .analyze();
  expect(violations).toEqual([]);
  expect(errors).toEqual([]);
  await context.close();
}

async function verifyKeyboardAndCopy() {
  const { context, page, errors, root } = await openPage({
    time: activeTime,
    viewport: { width: 1440, height: 960 },
  });
  const note = root.locator("p[aria-live]");
  const events = [];
  for (const [index, item] of [...codes.entries()].reverse()) {
    const option = root.getByRole("button", {
      name: `${item.percent}% ${item.term}`,
    });
    await option.focus();
    await page.keyboard.press("Enter");
    events.push(["promo_select_code", item.code]);
    await expect(option).toHaveAttribute("aria-pressed", "true");
    await expect(root.locator('[aria-pressed="true"]')).toHaveCount(1);
    await expect(root.locator("h2")).toContainText(`${item.percent}%`);
    await expect(note).toHaveText(`${item.hint}. Mã ${item.code}`);
    const copy = root.getByRole("button", {
      name: `Lấy mã giảm ${item.percent}%`,
    });
    await copy.focus();
    await page.keyboard.press("Enter");
    events.push(["promo_copy_code", item.code]);
    const plans = root.getByRole("link", { name: "Chọn gói VPS" });
    await expect(plans).toHaveAttribute("href", plansHref);
    await expect(plans).toBeFocused();
    expect(
      await plans.evaluate((el) => getComputedStyle(el).outlineStyle),
    ).toBe("solid");
    await expect(note).toHaveText(`Đã sao chép mã ${item.code}`);
    expect(await page.evaluate(() => window.copied.at(-1))).toBe(item.code);
    expect(await promoEvents(page)).toEqual(events);
    if (index === 0) {
      await page.keyboard.press("Enter");
      await page.waitForURL(`**${plansHref}`);
      events.push(["promo_go_to_plans", item.code]);
      expect(await promoEvents(page)).toEqual(events);
    }
  }
  expect(errors).toEqual([]);
  await context.close();
}

async function verifyOfferTracking() {
  const { context, page, root } = await openPage({
    time: activeTime,
    viewport: { width: 1440, height: 960 },
  });
  await expect(root.getByRole("timer").getByRole("img")).toHaveCount(3);
  await page.evaluate(() =>
    document.addEventListener("click", (event) => event.preventDefault(), true),
  );
  for (const { name } of homePromotionOffers)
    await root.getByRole("link", { name }).click();
  expect(await promoEvents(page)).toEqual(
    homePromotionOffers.map(({ name }) => ["promo_offer_click", name]),
  );
  await context.close();
}

async function verifyBlockedClipboard() {
  const { context, page, root } = await openPage({
    time: activeTime,
    clipboard: "deny",
    viewport: { width: 390, height: 844 },
  });
  await expect(root.getByRole("timer").getByRole("img")).toHaveCount(3);
  await root.getByRole("button", { name: /^Lấy mã/ }).click();
  await expect
    .poll(() => page.evaluate(() => getSelection().toString()))
    .toBe(codes[0].code);
  await expect(root.getByRole("button", { name: /^Lấy mã/ })).toBeVisible();
  expect(await promoEvents(page)).toEqual([]);
  await context.close();
}

async function expectExpired(root) {
  await expect(root.locator("h2")).toBeHidden();
  await expect(root.locator('[role="timer"]')).toBeHidden();
  // Offers without their own deadline outlive the campaign.
  const evergreen = homePromotionOffers.filter((offer) => !offer.endsAt);
  for (const { name } of evergreen)
    await expect(root.getByRole("link", { name })).toBeVisible();
}

async function verifyExpiry() {
  const live = await openPage({
    time: endsAt - 30_000,
    viewport: { width: 1440, height: 960 },
  });
  await expect(
    live.root.getByRole("timer").getByRole("img", { name: "0", exact: true }),
  ).toHaveCount(3);
  await live.page.clock.fastForward(31_000);
  await expectExpired(live.root);
  await live.context.close();

  for (const width of [390, 1440]) {
    const { context, root, errors } = await openPage({
      time: endsAt + 1000,
      viewport: { width, height: 960 },
    });
    await expectExpired(root);
    await root.screenshot({
      path: `artifacts/promotions-expired-${width}.png`,
    });
    expect(errors).toEqual([]);
    await context.close();
  }

  // Cached HTML: the inline script alone must hide the campaign before React.
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.clock.install({ time: endsAt + 1000 });
  await page.route(/\.js(\?|$)/, (route) => route.abort());
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await expectExpired(page.locator("#uu-dai"));
  await context.close();
}

const checks = {
  ...Object.fromEntries(
    [320, 360, 390, 768, 860, 1024, 1200, 1216, 1280, 1440, 1920].map(
      (width) => [`layout ${width}px`, () => verifyLayout(width)],
    ),
  ),
  "keyboard, copy and plans link": verifyKeyboardAndCopy,
  "offer tracking": verifyOfferTracking,
  "blocked clipboard": verifyBlockedClipboard,
  expiry: verifyExpiry,
};

try {
  const queue = Object.entries(checks);
  const failures = [];
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [name, check] = next;
      try {
        await check();
        console.log(`PASS ${name}`);
      } catch (error) {
        failures.push(name);
        console.error(`FAIL ${name}\n${error.message}`);
      }
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  if (failures.length) process.exitCode = 1;
} finally {
  await browser.close();
}
