import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const base = process.env.TEST_BASE_URL || "http://localhost:3000";
const startsAt = "2026-11-30T15:00:00+07:00";
const nextStartsAt = "2026-11-30T20:00:00+07:00";
const endsAt = "2026-11-30T17:00:00.000Z";
const start = Date.parse(startsAt);
const nextStart = Date.parse(nextStartsAt);
const end = Date.parse(endsAt);
const offers = {
  freeAmd: { code: "TEST-VPS-FREEAMD" },
  freePlatinum: { code: "TEST-VPS-FREEPLATINUM" },
  free: { code: "TEST-DOMAIN-FREE" },
  vps99: { code: "TEST-VPS-99" },
  vps70: { code: "TEST-VPS-70" },
  vps60: { code: "TEST-VPS-60" },
};
const offerCount = Object.keys(offers).length;
const codePattern =
  /\b(?:(?:TEST|CYBER26|BFCYBER26)-(?:VPS|DOMAIN)|CYBERFLASH26)-[A-Z0-9]+\b/;
const vpsStore =
  "https://support.interdata.vn/index.php?rp=/store/vps-platinum-viettel-hcm";
const checkouts = {
  freeAmd: "https://support.interdata.vn/index.php?rp=/store/amd-g3-vps",
  freePlatinum: vpsStore,
  free: "https://support.interdata.vn/cart.php?a=add&domain=register",
  vps99: vpsStore,
  vps70: vpsStore,
  vps60: vpsStore,
};
const vpsSpecs = "1 vCore - 2GB RAM - 20GB SSD";
const eveningVpsSpecs = "2 vCore - 2GB RAM - 30GB SSD";
const platinumSpecs = "Tối đa 4 vCPU - 8GB RAM - 80GB SSD";
const offerSpecs = {
  freeAmd: vpsSpecs,
  freePlatinum: vpsSpecs,
  vps99: vpsSpecs,
  vps70: platinumSpecs,
  vps60: platinumSpecs,
};
const releasedOffers = Object.fromEntries(
  Object.entries(offers).map(([id, { code }]) => [
    id,
    {
      code,
      specs: offerSpecs[id],
      cycle: id === "free" ? "1 năm" : "3–12 tháng",
      checkoutHref: checkouts[id],
    },
  ]),
);
const eveningOffers = Object.fromEntries(
  Object.entries(releasedOffers).map(([id, offer], index) => [
    id,
    {
      ...offer,
      specs: offer.specs === vpsSpecs ? eveningVpsSpecs : offer.specs,
      code:
        id === "free" ? "CYBERFLASH26-TEST0000" : `BFCYBER26-VPS-TEST000${index}`,
    },
  ]),
);
const directory = "artifacts/black-friday";
await fs.mkdir(directory, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.TEST_BROWSER_CHANNEL || undefined,
});
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const errors = [];
  const actualResponse = await page.request.get(
    `${base}/api/black-friday-flash-sale/?now=9999999999999`,
  );
  assert.equal(actualResponse.status(), 200);
  assert(actualResponse.headers()["cache-control"].includes("no-store"));
  const actualRelease = await actualResponse.json();
  assert.equal(actualRelease.startsAt, nextStartsAt);
  assert.equal(actualRelease.nextStartsAt, null);
  assert.equal(actualRelease.endsAt, endsAt);
  if (actualRelease.serverNow >= nextStart && actualRelease.serverNow < end) {
    assert.equal(actualRelease.status, "live");
    assert.deepEqual(Object.keys(actualRelease.offers), Object.keys(offers));
  } else {
    assert.equal(
      actualRelease.status,
      actualRelease.serverNow < nextStart ? "upcoming" : "ended",
    );
    assert.deepEqual(actualRelease.offers, {});
  }
  page.on("pageerror", (error) => errors.push(error.message));
  let serverNow = start - 86400000;
  let requests = 0;
  let failure = false;
  let codesReady = false;
  await page.route("**/api/black-friday-flash-sale/", async (route) => {
    requests++;
    if (failure) return route.fulfill({ status: 503, body: "Unavailable" });
    const live = serverNow >= start;
    const nextRound = serverNow >= nextStart;
    await route.fulfill({
      json: {
        serverNow,
        startsAt: nextRound ? nextStartsAt : startsAt,
        nextStartsAt: nextRound ? null : nextStartsAt,
        status: live ? "live" : "upcoming",
        offers: live && codesReady && !nextRound ? releasedOffers : {},
      },
    });
  });
  // An advanced device clock must not reveal codes before the server opens.
  await page.clock.setFixedTime(new Date(start + 86400000));
  assert.equal((await page.goto(`${base}/blackfriday/`)).status(), 200);
  await expect(
    page.getByRole("dialog", { name: "CYBER MONDAY 30.11" }),
  ).toBeHidden();
  await expect(page.getByRole("img", { name: "Black Friday Sale" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Khám phá ưu đãi" }),
  ).toHaveAttribute("href", "#best-plans");
  assert(!codePattern.test(await page.content()));
  const section = page.locator("#flash-sale");
  await expect(section).toBeVisible();
  await expect(section.locator(`time[datetime="${startsAt}"]`)).toHaveText(
    "15H · 30/11/2026",
  );
  await expect(section.locator("time")).toHaveCount(2);
  await expect(section.locator(`time[datetime="${nextStartsAt}"]`)).toHaveText(
    "20H",
  );
  await expect(section.getByText(/^Khung giờ tiếp theo/)).toBeVisible();
  await expect(section.getByText(/^Đếm ngược đến khung/)).toHaveCount(0);
  await expect(section.getByRole("timer")).toHaveAccessibleName(/^Khung 15H,/);
  await expect(page.locator('nav a[href="#flash-sale"]')).toBeVisible();
  await expect(section.locator("article")).toHaveCount(offerCount);
  await expect(section.locator('[data-service="cloud"]')).toHaveCount(0);
  await expect(section.locator("h3")).toHaveText([
    "Quà tặng đặc biệt",
    "Flash Sale VPS Platinum Giảm Đến 99%",
  ]);
  const specs = section.locator('[class*="specs"]');
  const cycles = section.locator("article").getByText(/^Chu kỳ /);
  await expect(specs).toHaveCount(0);
  await expect(cycles).toHaveCount(0);
  await expect(section.locator('[data-service="vps"] strong')).toHaveText([
    "99%",
    "70%",
    "60%",
  ]);
  for (const [id, name] of [
    ["freeAmd", "VPS AMD"],
    ["freePlatinum", "VPS Platinum"],
    ["free", "tên miền .COM"],
  ]) {
    const card = section.locator(`[data-offer="${id}"]`);
    await expect(card.getByRole("heading")).toHaveText(`Tặng miễn phí ${name}`);
    await expect(card.getByText("0đ", { exact: true })).toBeVisible();
  }
  await expect(section.locator('[data-offer="free"] h4 + p')).toHaveText(
    "Săn Tên Miền Đẹp Cho Thương Hiệu Của Bạn",
  );
  await expect(section.getByText(vpsSpecs, { exact: true })).toHaveCount(0);
  const locked = section.getByText("Mã đang cập nhật", { exact: true });
  const quantities = section.getByText(/^Chỉ \d{2} mã$/i);
  await expect(locked).toHaveCount(offerCount);
  await expect(section.getByRole("timer").locator("strong").first()).toHaveText(
    "01",
  );
  await expect(section.getByRole("button")).toHaveCount(0);
  const registerLinks = section.getByRole("link", { name: /^Đăng ký ngay/ });
  await expect(section.locator("article a")).toHaveCount(0);
  await expect(quantities).toHaveCount(0);
  assert(!codePattern.test(await section.innerHTML()));
  for (const width of [
    320, 360, 385, 386, 390, 540, 640, 651, 741, 768, 800, 1024, 1440, 1920,
  ]) {
    await page.setViewportSize({ width, height: 1000 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `Upcoming overflow at ${width}`,
    );
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  let axe = await new AxeBuilder({ page }).include("#flash-sale").analyze();
  assert.deepEqual(
    axe.violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map(({ target }) => target),
    })),
    [],
  );
  await section.screenshot({
    path: `${directory}/flash-sale-upcoming-1440.png`,
    style:
      ".site-header, [class*='floating-contact'] { visibility: hidden !important; }",
  });
  await page.setViewportSize({ width: 390, height: 1000 });
  await section.screenshot({
    path: `${directory}/flash-sale-upcoming-390.png`,
    style:
      ".site-header, [class*='floating-contact'] { visibility: hidden !important; }",
  });

  // An open page crosses the boundary and fetches codes without a reload.
  serverNow = start - 2000;
  await page.reload();
  await expect(section.getByRole("timer").locator("strong").last()).toHaveText(
    "02",
  );
  const countBefore = requests;
  failure = true;
  await expect
    .poll(() => requests, { timeout: 5000 })
    .toBeGreaterThan(countBefore);
  await expect(section.getByRole("button")).toHaveCount(0);
  await expect(registerLinks).toHaveCount(0);
  await expect(quantities).toHaveCount(0);
  failure = false;
  serverNow = start;
  await expect(section.getByRole("timer")).toHaveAccessibleName(/^Khung 20H,/);
  await expect(locked).toHaveCount(offerCount);
  await expect(section.getByRole("button")).toHaveCount(0);
  await expect(registerLinks).toHaveCount(0);
  await expect(specs).toHaveCount(0);
  await expect(quantities).toHaveCount(0);

  codesReady = true;
  await page.evaluate(() => window.dispatchEvent(new Event("pageshow")));
  await expect(section.getByRole("button")).toHaveCount(offerCount, {
    timeout: 5000,
  });
  await expect(registerLinks).toHaveCount(offerCount);
  await expect(specs).toHaveText([vpsSpecs, platinumSpecs, platinumSpecs]);
  await expect(section.getByText(vpsSpecs, { exact: true })).toHaveCount(3);
  await expect(section.getByRole("timer")).toHaveCount(1);
  await expect(quantities).toHaveCount(0);
  for (const [id, { code }] of Object.entries(offers)) {
    const spacedCode = Array.from(code).join(" ");
    const card = section.locator(`[data-offer="${id}"]`);
    const copy = card.getByRole("button");
    await expect(
      card.getByText(`Chu kỳ ${releasedOffers[id].cycle}`, { exact: true }),
    ).toBeVisible();
    await expect(copy).toHaveText(spacedCode);
    await expect(card.getByText("Nhập mã", { exact: true })).toBeVisible();
    const register = card.getByRole("link", { name: /^Đăng ký ngay/ });
    await expect(register).toHaveAttribute("href", checkouts[id]);
    const [copyBox, registerBox] = await Promise.all([
      copy.boundingBox(),
      register.boundingBox(),
    ]);
    assert(
      registerBox && copyBox && registerBox.y >= copyBox.y + copyBox.height,
    );
    await copy.click();
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      spacedCode,
    );
  }
  await expect(page.locator('#ma-giam-gia [class*="couponCode"]')).toHaveText([
    "BF26-VPS55",
    "BF26-VPS50",
    "BF26-VPS45",
    "BF26-CLOUD40",
    "BF26-CLOUD35",
    "BF26-CLOUD30",
  ]);
  await page.reload();
  await expect(section.getByRole("button")).toHaveCount(offerCount);
  for (const width of [320, 390, 640, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `Live overflow at ${width}`,
    );
    const brokenSpecs = await specs.evaluateAll((lines) =>
      lines
        .filter((line) => {
          const text = document.createRange();
          text.selectNodeContents(line);
          const box = line.getBoundingClientRect();
          return Array.from(text.getClientRects()).some(
            (rect) => rect.left < box.left - 1 || rect.right > box.right + 1,
          );
        })
        .map((line) => line.textContent),
    );
    assert.deepEqual(
      brokenSpecs,
      [],
      `Configuration line does not fit at ${width}px`,
    );
    for (const button of await section.getByRole("button").all()) {
      assert(
        await button.evaluate((el) => {
          const box = el.getBoundingClientRect();
          const text = el.querySelector("span").getBoundingClientRect();
          const icon = el.querySelector("svg").getBoundingClientRect();
          return (
            text.left >= box.left &&
            text.right <= icon.left + 1 &&
            icon.right <= box.right + 1
          );
        }),
        `Code overflow at ${width}`,
      );
    }
    if ([390, 1440].includes(width))
      await section.screenshot({
        path: `${directory}/flash-sale-live-${width}.png`,
        style:
          ".site-header, [class*='floating-contact'] { visibility: hidden !important; }",
      });
  }
  await section.locator("summary").click();
  await expect(section.locator("details li:visible")).toHaveText([
    "Mã giảm ONETIME. Ưu tiên khách hàng thanh toán nhanh và sớm nhất.",
    "Mã giảm giá không có khoảng trống. Khuyến nghị khách hàng nhập thủ công.",
    "Các hóa đơn không được thanh toán sau 15 phút kể từ khi khởi tạo sẽ bị xóa.",
    "Chương trình không áp dụng cho thanh toán qua tài khoản credit tại InterData.",
    "Chương trình không áp dụng chung với các chương trình khuyến mãi khác.",
    "Mỗi khách hàng được tham gia 1 lần trong toàn bộ chương trình.",
    "Trong mọi trường hợp, quyết định của InterData là quyết định cuối cùng.",
  ]);
  axe = await new AxeBuilder({ page }).include("#flash-sale").analyze();
  assert.deepEqual(
    axe.violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map(({ target }) => target),
    })),
    [],
  );
  // A slow device clock must not delay codes once the server has opened.
  await page.clock.setFixedTime(new Date(start - 86400000));
  await page.reload();
  await expect(section.getByRole("button")).toHaveCount(offerCount);
  // An already-open page also picks up the release at the boundary without a visibility event.
  serverNow = start - 2000;
  await page.reload();
  await expect(locked).toHaveCount(offerCount);
  await expect(quantities).toHaveCount(0);
  serverNow = start;
  await expect(section.getByRole("button")).toHaveCount(offerCount);
  // The already-open 15H round retires its codes when the clock reaches 20H.
  serverNow = nextStart - 2000;
  await page.reload();
  await expect(section.getByRole("button")).toHaveCount(offerCount);
  serverNow = nextStart;
  await expect(section.getByRole("button")).toHaveCount(0);
  await expect(locked).toHaveCount(offerCount);
  await expect(section.locator("article a")).toHaveCount(0);
  await expect(specs).toHaveCount(0);
  await expect(cycles).toHaveCount(0);
  await expect(section.getByText(vpsSpecs, { exact: true })).toHaveCount(0);
  await expect(section.locator(`time[datetime="${nextStartsAt}"]`)).toHaveText(
    "20H · 30/11/2026",
  );
  await expect(section.getByRole("timer")).toHaveCount(0);
  await expect(
    section.getByText("Mã ưu đãi đang cập nhật.", { exact: true }),
  ).toBeVisible();
  serverNow = nextStart - 2000;
  await page.unroute("**/api/black-friday-flash-sale/");
  await page.route("**/api/black-friday-flash-sale/", (route) => {
    if (failure) return route.fulfill({ status: 503, body: "Unavailable" });
    const status =
      serverNow < nextStart ? "upcoming" : serverNow < end ? "live" : "ended";
    return route.fulfill({
      json: {
        serverNow,
        startsAt: nextStartsAt,
        nextStartsAt: null,
        endsAt,
        status,
        offers: status === "live" ? eveningOffers : {},
      },
    });
  });
  await page.reload();
  await expect(section.getByRole("timer")).toHaveAccessibleName(/^Khung 20H,/);
  await expect(locked).toHaveCount(offerCount);
  await expect(section.getByRole("button")).toHaveCount(0);
  await expect(registerLinks).toHaveCount(0);
  await expect(specs).toHaveCount(0);
  await expect(cycles).toHaveCount(0);
  await expect(section.getByText(eveningVpsSpecs, { exact: true })).toHaveCount(0);
  assert(!codePattern.test(await section.innerHTML()));

  serverNow = nextStart;
  await expect(section.getByText("Flash Sale đang diễn ra.")).toBeVisible();
  await expect(registerLinks).toHaveCount(offerCount);
  await expect(specs).toHaveText([eveningVpsSpecs, platinumSpecs, platinumSpecs]);
  await expect(section.getByText(eveningVpsSpecs, { exact: true })).toHaveCount(3);
  await expect(section.getByText(vpsSpecs, { exact: true })).toHaveCount(0);
  await expect(cycles).toHaveCount(offerCount);
  await page.setViewportSize({ width: 320, height: 1000 });
  for (const [id, { code }] of Object.entries(eveningOffers)) {
    const copy = section.locator(`[data-offer="${id}"]`).getByRole("button");
    await expect(copy).toHaveText(Array.from(code).join(" "));
    assert(await copy.evaluate((el) => el.scrollWidth <= el.clientWidth));
  }

  // The same tab locks the offers at midnight even if the API is unavailable.
  serverNow = end - 2000;
  await page.reload();
  await expect(section.getByRole("button")).toHaveCount(offerCount);
  failure = true;
  await expect(section.getByText("Flash Sale đã kết thúc.")).toBeVisible();
  await expect(section.getByRole("button")).toHaveCount(0);
  await expect(registerLinks).toHaveCount(0);
  await expect(specs).toHaveCount(0);
  await expect(cycles).toHaveCount(0);
  assert(!codePattern.test(await section.innerHTML()));

  failure = false;
  serverNow = nextStart - 10000;
  await page.goto(`${base}/`);
  if (await page.locator("main[data-black-friday-page]").count()) {
    await expect(section.locator("time")).toHaveAttribute(
      "datetime",
      nextStartsAt,
    );
    await expect(section.getByRole("timer")).toHaveAccessibleName(/^Khung 20H,/);
    await expect(locked).toHaveCount(offerCount);
    await expect(specs).toHaveCount(0);
    await expect(cycles).toHaveCount(0);
    await expect(section.getByRole("button")).toHaveCount(0);
    await expect(registerLinks).toHaveCount(0);
  }
  assert.deepEqual(errors, []);
  console.log(
    "Flash Sale UI: countdown, timed 20H release and expiry, clipboard, clock skew, retries, responsive layouts and accessibility passed.",
  );
} finally {
  await browser.close();
}
