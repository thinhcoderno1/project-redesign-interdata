import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { loadProjectModule } from "./load-project-typescript.mjs";

const {
  canhMeAmdGid,
  canhMePlatinumPerformanceGid,
  shouldShowBuyTwoGetOne,
  visibleDeals,
} = loadProjectModule("src/components/canh-me/data.ts");
const { getCanhMeSaleRelease } = loadProjectModule(
  "src/lib/canh-me-flash-sale.ts",
);
const {
  flashSale1212StartsAt,
  flashSale1212FirstEndsAt,
  flashSale1212SecondStartsAt,
  flashSale1212EndsAt,
  flashSale1212Visible,
} = loadProjectModule("src/data/promotions.ts");

const showAmd = visibleDeals.some(({ gid }) => gid === canhMeAmdGid);
const showPageFlashSale = flashSale1212Visible && showAmd;
const firstOpening = Date.parse(flashSale1212StartsAt);
const firstClosing = Date.parse(flashSale1212FirstEndsAt);
const secondOpening = Date.parse(flashSale1212SecondStartsAt);
const closing = Date.parse(flashSale1212EndsAt);
assert.equal(flashSale1212EndsAt, "2026-12-12T16:00:00+07:00");
const saleEndpoint = "**/api/canh-me-flash-sale/";
const upcomingTime = firstOpening - 2 * 60 * 60 * 1000;

const base = process.env.TEST_BASE_URL || "http://localhost:3100";
const directory = "artifacts/canh-me";
await fs.mkdir(directory, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.TEST_BROWSER_CHANNEL || "msedge",
});
const errors = [];
const months = {
  monthly: 1,
  quarterly: 3,
  semiannually: 6,
  annually: 12,
  biennially: 24,
  triennially: 36,
};
const groups = [
  {
    gid: canhMeAmdGid,
    periods: ["annually", "biennially", "triennially"],
    selected: 0,
  },
  {
    gid: canhMePlatinumPerformanceGid,
    periods: ["annually", "biennially", "triennially"],
    selected: 0,
  },
  { gid: 87, periods: ["annually", "biennially", "triennially"], selected: 0 },
  { gid: 96, periods: Object.keys(months), selected: 4 },
].filter(({ gid }) => showAmd || gid !== canhMeAmdGid);
async function fetchProducts(gid) {
  const moduleQuery = gid === 96 ? "&module" : "";
  const response = await fetch(
    `https://support.interdata.vn/packages.php?gid=${gid}${moduleQuery}`,
    { signal: AbortSignal.timeout(20000) },
  );
  assert(response.ok);
  const { products, success } = await response.json();
  assert.equal(success, true);
  assert(Array.isArray(products) && products.length > 0);
  return products.filter((product) => gid !== 96 || product.pid !== 518);
}

const [pricing, amdReferenceProducts] = await Promise.all([
  Promise.all(groups.map(({ gid }) => fetchProducts(gid))),
  showAmd ? fetchProducts(67) : [],
]);
// Each entry gives the Gen 3 PID and monthly cost of the additional resources.
const amdReferencePlans = {
  594: [371, 60_000],
  595: [372, 220_000],
  596: [375, 100_000],
  597: [376, 400_000],
  598: [377, 520_000],
  599: [378, 1_560_000],
};
const yearlyPeriodSuffixes = {
  annually: "/năm",
  biennially: "/2 năm",
  triennially: "/3 năm",
};
const platinumOriginalPrices = {
  "PLATINUM BASE": ["2.853.600", "5.416.800", "7.689.600"],
  "PLATINUM PRO": ["8.476.800", "16.118.400", "22.924.800"],
  "PLATINUM ULTRA": ["17.232.000", "32.976.000", "47.232.000"],
  "PLATINUM TURBO": ["33.997.100", "64.594.600", "91.792.300"],
};

function dismissChristmasMinigame() {
  sessionStorage.setItem("interdata:christmas-minigame-2026:dismissed", "1");
}

try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  await page.addInitScript(dismissChristmasMinigame);
  await page.clock.setFixedTime(new Date(upcomingTime));
  await page.route(saleEndpoint, (route) =>
    route.fulfill({ json: getCanhMeSaleRelease(upcomingTime) }),
  );
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal((await page.goto(`${base}/canhme/`)).status(), 200);
  const banner = page.locator('dialog[aria-labelledby="flash-sale-1212-title"]');
  if (flashSale1212Visible) {
    await expect(
      banner.getByText("15H · Ngày 12/12/2026", { exact: true }),
    ).toBeVisible();
    await expect(banner.getByRole("timer").locator("strong")).toHaveText([
      "00",
      "06",
      "00",
      "00",
    ]);
    await banner.getByRole("button", { name: "Đóng banner Flash Sale" }).click();
  } else {
    await expect(banner).toHaveCount(0);
  }
  await expect(page.locator("h1")).toHaveCount(1);
  const hero = page.locator('section[aria-labelledby="canhme-title"]');
  await expect(hero.getByRole("link")).toHaveCount(1);
  const trialLink = hero.getByRole("link", {
    name: "Dùng thử miễn phí",
    exact: true,
  });
  const trialUrl = new URL(await trialLink.getAttribute("href"));
  assert.equal(
    `${trialUrl.origin}${trialUrl.pathname}`,
    "https://m.me/interdata.com.vn",
  );
  assert.equal(
    trialUrl.searchParams.get("text"),
    "Tôi cần hỗ trợ đăng ký dùng thử!",
  );
  await expect(page.locator(".site-header")).toHaveCount(1);
  await expect(page.locator("footer")).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://interdata.vn/canhme/",
  );
  await expect(page.locator(".nav-promotion")).toHaveAttribute(
    "href",
    "/canhme/",
  );
  const bundle = page.locator("#mua-2-tang-1");
  const bundleLink = page.locator('nav a[href="#mua-2-tang-1"]');
  if (shouldShowBuyTwoGetOne()) {
    await bundleLink.click();
    await expect(page).toHaveURL(/#mua-2-tang-1$/);
    await expect(bundle.locator("h2")).toHaveText(
      "MUA 2 TẶNG 1 - GIẢM THÊM 35% ĐỊNH KỲ",
    );
    await expect(bundle.locator("h2 + p")).toHaveText(
      "THÊM TÀI NGUYÊN - GIẢM CHI PHÍ",
    );
    const consultationMessage =
      "Tư vấn giúp tôi chương trình Mua 2 Tặng 1 - Giảm 35% định kỳ";
    const messengerHref = `https://m.me/interdata.com.vn?text=${encodeURIComponent(consultationMessage)}`;
    for (const [service, href] of [
      ["VPS", "/thue-vps/"],
      ["CLOUD SERVER", "/cloud-server/"],
    ]) {
      const ticket = bundle.getByRole("article", {
        name: service,
        exact: true,
      });
      await expect(
        ticket.getByText(`02 ${service}`, { exact: true }),
      ).toBeVisible();
      await expect(
        ticket.getByText("-35% ĐỊNH KỲ / DỊCH VỤ", { exact: true }),
      ).toBeVisible();
      await expect(ticket.getByText("từ 1 năm", { exact: true })).toBeVisible();
      await expect(ticket).toContainText(`01 ${service} Chu kỳ 1 năm`, {
        useInnerText: true,
      });
      await expect(
        ticket.getByText("Gia hạn giảm 35% định kỳ", { exact: true }),
      ).toBeVisible();
      await expect(
        ticket.getByRole("link", {
          name: "CHAT VỚI TƯ VẤN VIÊN",
          exact: true,
        }),
      ).toHaveAttribute("href", messengerHref);
      await expect(
        ticket.getByRole("button", { name: /Sao chép mã/ }),
      ).toHaveCount(0);
      await expect(
        ticket.getByRole("link", { name: `XEM PLANS ${service}`, exact: true }),
      ).toHaveAttribute("href", href);
    }
  } else {
    await expect(bundle).toHaveCount(0);
    await expect(bundleLink).toHaveCount(0);
  }
  const programs = page.locator(".cm-deal-program");
  await expect(programs).toHaveCount(groups.length);
  await expect(
    page.locator("#canhme-deal-87 .cm-program-eyebrow"),
  ).toHaveText("VPS Hiệu Năng Cao Cho Developer & Business");
  await expect(page.locator('nav a[href="#canhme-deal-87"]')).toHaveText(
    "VPS Premium",
  );
  await expect(
    page.locator('#canhme-deal-89, a[href="#canhme-deal-89"]'),
  ).toHaveCount(0);
  await expect(
    page.locator('#canhme-platinum-clone, a[href="#canhme-platinum-clone"]'),
  ).toHaveCount(0);
  const platinum = page.locator("#canhme-platinum-performance-2026");
  await expect(platinum.locator(".cm-program-eyebrow")).toHaveText(
    "PLATINUM PERFORMANCE 2026",
  );
  await expect(
    page.locator("#canhme-platinum-performance-2026 + #canhme-deal-87 + #canhme-deal-96"),
  ).toBeVisible();
  await expect(
    page.locator('nav a[href="#canhme-platinum-performance-2026"]'),
  ).toHaveText("VPS Platinum Performance");
  await expect(platinum.locator(".cm-deal-card")).toHaveCount(4);
  const amd = page.locator("#canhme-amd");
  const amdLink = page.locator('nav a[href="#canhme-amd"]');
  if (showAmd) {
    await expect(programs.first()).toHaveAttribute("id", "canhme-amd");
    await expect(amd.locator(".cm-program-eyebrow")).toHaveText(
      "VPS AMD GEN 2 HYPER SPEED",
    );
    await expect(amdLink).toHaveText("VPS AMD Hyper Speed");
    const amdIntro = amd.locator(".cm-program-intro");
    await expect(
      amdIntro.getByText("HIỆU NĂNG BỨT PHÁ - TỐI ƯU CHI PHÍ", { exact: true }),
    ).toBeVisible();
    await expect(
      amdIntro.getByRole("list", { name: "Điểm nổi bật" }).getByRole("listitem"),
    ).toHaveText([
      "AMD 2.9GHz Base",
      "NVMe U.2 Gen 4",
      "Firewall 40Gbps",
      "Uptime 99.9%",
    ]);
    const amdGrid = amd.locator(".cm-deal-grid");
    await expect(amdGrid).toHaveAttribute("id", "canhme-amd-pricing");
    await expect(amdGrid.locator("article")).toHaveCount(6);
    await expect(amdGrid.getByText(/\d+ vCPU AMD 2\.9GHz Base/)).toHaveCount(6);
    await expect(amdGrid.locator("del.cm-original-price")).toHaveCount(6);
    const featuredAmd = amdGrid.locator(".cm-deal-card.is-featured");
    await expect(featuredAmd.getByRole("heading")).toHaveText("AMD Boost");
    await expect(featuredAmd.locator(".cm-featured-label")).toHaveText(
      "Đăng ký nhiều",
    );
    const amdPeriods = amd.locator(".cm-period-tabs button");
    await expect(amdPeriods).toHaveCount(3);
    await amdPeriods.nth(1).click();
    await expect(
      page.locator("#canhme-deal-96 .cm-period-tabs button").nth(4),
    ).toHaveAttribute("aria-pressed", "true");
    await amdPeriods.first().click();
    await expect(amdGrid.getByText("Đang cập nhật", { exact: true })).toHaveCount(
      pricing[0].length,
    );
  } else {
    await expect(amd).toHaveCount(0);
    await expect(amdLink).toHaveCount(0);
  }
  await expect(
    page.getByRole("heading", {
      name: "INTER PLATINUM SERIES 2026",
      exact: true,
    }),
  ).toHaveCount(0);
  await expect(page.locator("#renewal-bonus, .cm-service-coupons")).toHaveCount(
    0,
  );
  if (showPageFlashSale) {
    const flashSale = page.locator("#flash-sale");
    await page
      .getByRole("link", { name: "Flash Sale 12.12", exact: true })
      .click();
    await expect(page).toHaveURL(/#flash-sale$/);
    await expect(flashSale.locator("time")).toHaveAttribute(
      "datetime",
      flashSale1212SecondStartsAt,
    );
    await expect(
      flashSale.getByText("15H · Ngày 12/12/2026", { exact: true }),
    ).toBeVisible();
    await expect(
      flashSale.getByText(
        "Mã giảm giá không có khoảng trống. Khuyến nghị khách hàng nhập thủ công.",
        { exact: true },
      ),
    ).toBeVisible();
    const fixedPrice = flashSale.getByRole("region", {
      name: "VPS ĐỒNG GIÁ 12K",
    });
    await expect(fixedPrice.locator("h4")).toHaveText([
      "VPS AMD",
      "VPS PLATINUM",
      "VPS GOLD",
      "VPS VIBE CODING",
    ]);
    await expect(fixedPrice.locator("article p")).toHaveText(
      Array(4).fill("12K"),
    );
    for (const detail of ["?? vCPU - ?? GB RAM - ?? GB SSD", "Chu kỳ ?? tháng"]) {
      await expect(fixedPrice.getByText(detail, { exact: true })).toHaveCount(4);
    }
    await expect(fixedPrice.getByText(/^Số lượng:/)).toHaveCount(0);
    for (const [name, storefront] of [
      ["VPS AMD", "amd-g3-vps"],
      ["VPS PLATINUM", "vps-platinum-viettel-hcm"],
      ["VPS GOLD", "vps-gold"],
      ["VPS VIBE CODING", "vps-vibe-coding-2026"],
    ]) {
      await expect(
        fixedPrice.getByRole("link", { name: `Đăng ký ${name}`, exact: true }),
      ).toHaveAttribute(
        "href",
        `https://support.interdata.vn/index.php?rp=/store/${storefront}`,
      );
    }
    await expect(
      flashSale.getByText("Đang cập nhật", { exact: true }),
    ).toHaveCount(6);
    const stack = flashSale.getByRole("region", { name: "DEAL CHỒNG DEAL" });
    await expect(stack).toContainText("TIẾT KIỆM ĐẾN 80%");
    await expect(stack).toContainText("NHẬN THÊM ĐẾN 50GB SSD");
    await stack.getByRole("link", { name: "Xem bảng giá" }).click();
    await expect(page).toHaveURL(/#canhme-amd$/);
    const discounts = flashSale.getByRole("region", {
      name: "Flash Sale VPS Giảm Đến 68%",
    });
    for (const [percent, cycle] of [
      [68, "2 năm"],
      [60, "1 năm"],
    ]) {
      const ticket = discounts
        .getByRole("article")
        .filter({ hasText: `Giảm ${percent}%` });
      await expect(
        ticket.getByText(`Chu kỳ ${cycle}`, { exact: true }),
      ).toBeVisible();
      await expect(
        ticket.getByRole("link", { name: "XEM PLANS VPS" }),
      ).toHaveAttribute("href", "/thue-vps/");
    }
  } else {
    await expect(
      page.locator('#flash-sale, a[href="#flash-sale"]'),
    ).toHaveCount(0);
  }
  for (const [index, group] of groups.entries()) {
    const groupPricing = pricing[index];
    const program = programs.nth(index);
    await expect(program.locator(".cm-deal-card")).toHaveCount(
      groupPricing.length,
    );
    if (group.periods.length > 1)
      await expect(
        program.locator(".cm-period-tabs button").nth(group.selected),
      ).toHaveAttribute("aria-pressed", "true");
    for (const [cycleIndex, cycle] of group.periods.entries()) {
      if (group.periods.length > 1)
        await program.locator(".cm-period-tabs button").nth(cycleIndex).click();
      for (const [productIndex, product] of groupPricing.entries()) {
        const card = program.locator(".cm-deal-card").nth(productIndex);
        await expect(card.locator("h3")).toHaveText(product.name);
        const value = product.pricing.VND[cycle];
        const total = Number(value);
        if (!Number.isFinite(total) || total <= 0) {
          await expect(card.locator("a")).toHaveAttribute("href", "/lien-he/");
          continue;
        }
        const shown =
          group.gid === 96 ? Math.round(total / months[cycle]) : total;
        await expect(card.locator(".cm-price")).toContainText(
          `${shown.toLocaleString("vi-VN")}đ`,
        );
        if (group.gid === canhMeAmdGid) {
          const [pid, monthlyUpgrade] = amdReferencePlans[product.pid];
          const basePlan = amdReferenceProducts.find(
            (plan) => plan.pid === pid,
          );
          const reference =
            Number(basePlan.pricing.VND[cycle]) +
            monthlyUpgrade * months[cycle];
          const originalPrice = card.locator("del.cm-original-price");
          await expect(originalPrice).toContainText(
            `${reference.toLocaleString("vi-VN")}đ ${yearlyPeriodSuffixes[cycle]}`,
          );
          await expect(originalPrice).toHaveCSS(
            "text-decoration-line",
            "line-through",
          );
        }
        if (group.gid === canhMePlatinumPerformanceGid) {
          const reference = platinumOriginalPrices[product.name][cycleIndex];
          const originalPrice = card.locator("del.cm-original-price");
          await expect(originalPrice).toHaveText(
            `${reference} đ ${yearlyPeriodSuffixes[cycle]}`,
          );
          await expect(originalPrice).toHaveCSS(
            "text-decoration-line",
            "line-through",
          );
        }
        const checkout = new URL(await card.locator("a").getAttribute("href"));
        assert.equal(checkout.hostname, "support.interdata.vn");
        if (
          group.gid === canhMeAmdGid ||
          group.gid === canhMePlatinumPerformanceGid
        ) {
          const portal = new URL(product.product_url);
          assert.equal(checkout.pathname, portal.pathname);
          assert.equal(
            checkout.searchParams.get("rp"),
            portal.searchParams.get("rp"),
          );
        } else {
          assert.equal(checkout.searchParams.get("pid"), String(product.pid));
        }
        assert.equal(checkout.searchParams.get("billingcycle"), cycle);
        if (group.gid === 96)
          await expect(card.locator(".cm-price-summary")).toContainText(
            `${total.toLocaleString("vi-VN")}đ`,
          );
      }
    }
    if (group.gid === canhMePlatinumPerformanceGid || group.gid === 87) {
      await expect(program.locator(".cm-deal-toggle")).toHaveCount(0);
      for (const [index, product] of groupPricing.entries()) {
        const card = program.locator(".cm-deal-card").nth(index);
        const specs = product.description
          .replace(/<br\s*\/?\s*>/gi, "\n")
          .replace(/<[^>]+>/g, "")
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean);
        await expect(
          card.getByRole("list", { name: "Cấu hình" }).getByRole("listitem"),
        ).toHaveText(specs);
      }
    }
    const disclosure = program.locator(".cm-deal-toggle").first();
    if (await disclosure.count()) {
      await disclosure.click();
      await expect(disclosure).toHaveAttribute("aria-expanded", "true");
      await disclosure.click();
      await expect(disclosure).toHaveAttribute("aria-expanded", "false");
    }
    if (group.gid === 87) {
      await expect(program.locator(".cm-program-pricing-toggle")).toHaveCount(0);
      continue;
    }
    await program.locator(".cm-program-pricing-toggle").click();
    await expect(program.locator(".cm-deal-grid")).toHaveCount(0);
    if (groups.length > 1) {
      const otherProgram = programs.nth(index === 0 ? 1 : 0);
      await expect(otherProgram.locator(".cm-deal-grid")).toBeVisible();
    }
    await program.locator(".cm-program-pricing-toggle").click();
    await expect(program.locator(".cm-deal-grid")).toHaveCount(1);
  }
  await expect(page.locator("main #khach-hang, main #bao-chi")).toHaveCount(0);
  const faq = page.locator("#cau-hoi-thuong-gap");
  await expect(faq.locator("details")).toHaveCount(10);
  const faqColumns = await faq.locator("div:has(> details)").all();
  assert.equal(faqColumns.length, 2);
  for (const column of faqColumns) {
    await expect(column.locator("details")).toHaveCount(5);
  }
  const faqItem = faq.locator("details").first();
  await faqItem.locator("summary").press("Enter");
  await expect(faqItem).toHaveAttribute("open", "");
  await expect(faqItem.locator("p")).toHaveCount(2);
  await expect(faqItem.locator("p").last()).toBeVisible();

  const info = page.locator("#thong-tin-uu-dai details");
  const infoToggle = info.locator("summary");
  await infoToggle.press("Enter");
  await expect(info).toHaveAttribute("open", "");
  await expect(info.locator("h3")).toHaveCount(4);
  await expect(info.locator("h3").first()).toBeFocused();
  await info.getByRole("button", { name: "Thu gọn" }).click();
  await expect(info).not.toHaveAttribute("open", "");
  await expect(infoToggle).toBeFocused();
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(() => document.fonts.ready);
    if (width >= 1024) {
      const { rows, columns } = await platinum
        .locator(".cm-deal-card")
        .evaluateAll((cards) => ({
          rows: new Set(cards.map((card) => card.offsetTop)).size,
          columns: new Set(cards.map((card) => card.offsetLeft)).size,
        }));
      assert.equal(rows, 1, `Platinum Performance row count at ${width}`);
      assert.equal(columns, 4, `Platinum Performance column count at ${width}`);
    }
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Overflow at ${width}`,
    );
    const clipped = await page
      .locator(
        ".cm-program-copy,.cm-program-countdown,.cm-deal-body,.cm-price,.cm-deal-card h3",
      )
      .evaluateAll((elements) =>
        elements
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.className),
      );
    assert.deepEqual(clipped, [], `Clipped content at ${width}`);
    const wrappedTitles = await page
      .locator(".cm-deal-card h3")
      .evaluateAll((headings) =>
        headings
          .filter(
            (heading) => getComputedStyle(heading).whiteSpace !== "nowrap",
          )
          .map((heading) => heading.textContent),
      );
    assert.deepEqual(wrappedTitles, [], `Plan names can wrap at ${width}`);
    if (showAmd) {
      const cardSizes = await amd.locator(".cm-deal-card").evaluateAll((cards) =>
        cards.map((card) => {
          const box = card.getBoundingClientRect();
          const checkout = card.querySelector("a").getBoundingClientRect();
          return {
            width: box.width,
            height: box.height,
            bottom: box.bottom - checkout.bottom,
          };
        }),
      );
      for (const dimension of ["width", "height", "bottom"]) {
        const sizes = cardSizes.map((card) => card[dimension]);
        assert(
          Math.max(...sizes) - Math.min(...sizes) <= 1,
          `AMD card ${dimension} differs at ${width}`,
        );
      }
      const amdTabRows = await amd
        .locator(".cm-period-tabs button")
        .evaluateAll(
          (buttons) => new Set(buttons.map((button) => button.offsetTop)).size,
        );
      assert.equal(amdTabRows, 1, `AMD billing tabs wrap at ${width}`);
    }
    await page.screenshot({
      path: `${directory}/${width}.png`,
      fullPage: true,
    });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(async () => {
    for (const image of document.querySelectorAll("main img")) {
      image.loading = "eager";
      await image.decode();
    }
    document
      .querySelectorAll(
        "#cau-hoi-thuong-gap details, #thong-tin-uu-dai details",
      )
      .forEach((item) => (item.open = true));
  });
  const axe = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  await fs.writeFile(
    `${directory}/axe.json`,
    JSON.stringify(axe.violations, null, 2),
  );
  assert.deepEqual(
    axe.violations.map((v) => ({
      id: v.id,
      targets: v.nodes.map((n) => n.target),
    })),
    [],
  );
  const noJs = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const staticPage = await noJs.newPage();
  await staticPage.goto(`${base}/canhme/`);
  const staticRelease = await staticPage.request.get(
    `${base}/api/canh-me-flash-sale/`,
  );
  assert(staticRelease.ok());
  const { status: staticStatus } = await staticRelease.json();
  const staticSale = staticPage.locator("#flash-sale");
  if (showPageFlashSale) {
    await expect(staticSale.locator("time")).toHaveText(["15H"]);
    await expect(
      staticSale.getByText("Đang cập nhật", { exact: true }),
    ).toHaveCount(staticStatus === "ended" ? 0 : 6);
  } else {
    await expect(staticSale).toHaveCount(0);
  }
  await expect(staticPage.locator(".cm-deal-card")).toHaveCount(
    pricing.flat().length,
  );
  if (showAmd) {
    const firstStaticAmdCard = staticPage
      .locator("#canhme-amd-pricing article")
      .first();
    await expect(firstStaticAmdCard.getByRole("heading")).toHaveText(
      pricing[0][0].name,
    );
    await expect(
      firstStaticAmdCard.getByText("Đang cập nhật", { exact: true }),
    ).toHaveCount(staticStatus === "ended" ? 0 : 1);
    await expect(firstStaticAmdCard.locator(".cm-price")).toContainText(
      `${Number(pricing[0][0].pricing.VND.annually).toLocaleString("vi-VN")}\u0111`,
    );
    await expect(
      firstStaticAmdCard.locator("del.cm-original-price"),
    ).toContainText("/năm");
  } else {
    await expect(staticPage.locator("#canhme-amd")).toHaveCount(0);
  }
  const staticFaq = staticPage.locator("#cau-hoi-thuong-gap details").first();
  await staticFaq.locator("summary").click();
  await expect(staticFaq).toHaveAttribute("open", "");
  const staticInfo = staticPage.locator("#thong-tin-uu-dai details");
  await staticInfo.locator("summary").click();
  await expect(staticInfo.locator("h3").last()).toBeVisible();

  const saleContext = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const salePage = await saleContext.newPage();
  await salePage.addInitScript(dismissChristmasMinigame);
  salePage.on("pageerror", (error) => errors.push(error.message));
  await salePage.clock.install({ time: new Date(closing + 1000) });
  let releaseTime = firstOpening - 1500;
  let noonResponse = Promise.resolve();
  let resumeNoonResponse;
  await salePage.route(saleEndpoint, (route) =>
    noonResponse.then(() =>
      route.fulfill({ json: getCanhMeSaleRelease(releaseTime) }),
    ),
  );
  await Promise.all([
    salePage.waitForResponse((response) =>
      response.url().endsWith("/api/canh-me-flash-sale/"),
    ),
    salePage.goto(`${base}/canhme/`),
  ]);
  if (flashSale1212Visible) {
    await salePage
      .getByRole("button", { name: "Đóng banner Flash Sale" })
      .click();
  }
  const sale = salePage.locator("#flash-sale");
  const saleTimer = sale.getByRole("timer");
  const saleNavStatus = salePage.locator(
    'nav a[href="#flash-sale"] [role="status"]',
  );
  const saleFixedPrice = sale.getByRole("region", { name: "VPS ĐỒNG GIÁ 12K" });
  const soldOutLabels = saleFixedPrice.getByText("Hết mã", { exact: true });
  const amdSale = salePage.locator("#canhme-amd");
  const introCodes = sale.getByRole("button", { name: /^Sao chép mã/ });
  const amdCodes = amdSale.getByRole("button", { name: /^Sao chép mã/ });
  const amdPeriodsInSale = amdSale.locator(".cm-period-tabs");
  if (showPageFlashSale) {
    await expect(sale.getByText("Đang cập nhật", { exact: true })).toHaveCount(6);
  }
  await expect(amdCodes).toHaveCount(0);
  assert.equal(getCanhMeSaleRelease(firstOpening - 1).offers, null);

  releaseTime = firstOpening;
  await salePage.clock.fastForward(2000);
  if (showPageFlashSale) {
    await expect(introCodes).toHaveText([
      "V P S 6 8 - F L A S H D A Y 2 0 2 6",
      "V P S 6 0 - F L A S H D A Y 2 0 2 6",
    ]);
    await expect(soldOutLabels).toHaveCount(4);
    await expect(saleNavStatus).toHaveText("Đang diễn ra");
    await expect(saleTimer.locator("strong")).toHaveText(Array(4).fill("00"));
    await expect(
      sale.getByText("2 vCPU - 2 GB RAM - 30 GB SSD", { exact: true }),
    ).toHaveCount(3);
    await expect(
      sale.getByText("2 vCPU - 4 GB RAM - 30 GB SSD", { exact: true }),
    ).toHaveCount(1);
    await expect(sale.getByText("Chu kỳ 3 tháng", { exact: true })).toHaveCount(
      4,
    );
    await expect(saleFixedPrice.getByText(/^Số lượng:/)).toHaveCount(0);
  }
  assert(
    Object.values(
      getCanhMeSaleRelease(firstOpening).offers.fixedPrice.plans,
    ).every((plan) => !plan.code),
  );
  if (showAmd) {
    for (const [term, code, benefit] of [
      [
        "1 năm",
        "V P S 1 0 - I N T E R D A Y 2 0 2 6",
        "Giảm thêm 10% + 10GB SSD",
      ],
      [
        "2 năm",
        "V P S 1 5 - I N T E R D A Y 2 0 2 6",
        "Giảm thêm 15% + 30GB SSD",
      ],
      [
        "3 năm",
        "V P S 2 0 - I N T E R D A Y 2 0 2 6",
        "Giảm thêm 20% + 50GB SSD",
      ],
    ]) {
      await amdPeriodsInSale
        .getByRole("button", { name: term, exact: true })
        .click();
      await expect(amdCodes).toHaveText(Array(pricing[0].length).fill(code));
      await expect(amdSale.getByText(benefit, { exact: true })).toHaveCount(
        pricing[0].length,
      );
    }
    await expect(
      amdSale
        .locator(".cm-deal-card > a + div button")
        .filter({ hasText: "V P S 2 0 - I N T E R D A Y 2 0 2 6" }),
    ).toHaveCount(pricing[0].length);
    await amdCodes.first().click();
    await expect(amdSale.getByText("Đã sao chép", { exact: true })).toBeVisible();
    assert.equal(
      await salePage.evaluate(() => navigator.clipboard.readText()),
      "V P S 2 0 - I N T E R D A Y 2 0 2 6",
    );
  }

  assert.equal(
    getCanhMeSaleRelease(firstClosing - 1).offers.vps[68],
    "VPS68-FLASHDAY2026",
  );
  for (const time of [firstClosing, secondOpening - 1]) {
    const waiting = getCanhMeSaleRelease(time);
    assert.equal(waiting.status, "upcoming");
    assert.equal(waiting.startsAt, flashSale1212SecondStartsAt);
    assert.equal(waiting.offers, null);
  }

  releaseTime = firstClosing;
  noonResponse = new Promise((resolve) => {
    resumeNoonResponse = resolve;
  });
  await salePage.clock.fastForward(firstClosing - firstOpening + 500);
  await expect(introCodes).toHaveCount(0);
  await expect(amdCodes).toHaveCount(0);
  await expect(soldOutLabels).toHaveCount(0);
  if (showPageFlashSale) {
    for (const placeholder of [
      "Đang cập nhật",
      "?? vCPU - ?? GB RAM - ?? GB SSD",
      "Chu kỳ ?? tháng",
    ]) {
      await expect(
        saleFixedPrice.getByText(placeholder, { exact: true }),
      ).toHaveCount(4);
    }
    await expect(saleNavStatus).toHaveText("Sắp diễn ra");
    await expect(saleTimer).toHaveAccessibleName(/^Đếm ngược đến khung 15h, còn/);
    await expect(saleTimer.locator("strong").nth(1)).toHaveText(/^(02|03)$/);
  }
  const syncedAtNoon = salePage.waitForResponse((response) =>
    response.url().endsWith("/api/canh-me-flash-sale/"),
  );
  resumeNoonResponse();
  await syncedAtNoon;

  releaseTime = secondOpening;
  await salePage.clock.fastForward(secondOpening - firstClosing + 500);
  if (showPageFlashSale) {
    await expect(introCodes).toHaveText([
      "F L A S H D A Y 2 0 2 6 - V P S 6 8",
      "F L A S H D A Y 2 0 2 6 - V P S 6 0",
    ]);
    await expect(soldOutLabels).toHaveCount(4);
    await expect(saleNavStatus).toHaveText("Đang diễn ra");
    await expect(saleTimer).toHaveAccessibleName(
      /^Flash Sale kết thúc lúc 16:00, còn/,
    );
  }
  assert(
    Object.values(
      getCanhMeSaleRelease(secondOpening).offers.fixedPrice.plans,
    ).every((plan) => !plan.code),
  );
  const elapsedDuringAfternoon = 5000;
  await salePage.clock.fastForward(elapsedDuringAfternoon);
  if (showPageFlashSale) {
    await expect(saleTimer.locator("strong")).toHaveText([
      "00",
      "00",
      "59",
      /^\d{2}$/,
    ]);
  }
  if (showAmd) {
    for (const [term, code] of [
      ["3 năm", "I N T E R D A Y 2 6 - V P S 2 0"],
      ["2 năm", "I N T E R D A Y 2 6 - V P S 1 5"],
      ["1 năm", "I N T E R D A Y 2 6 - V P S 1 0"],
    ]) {
      await amdPeriodsInSale
        .getByRole("button", { name: term, exact: true })
        .click();
      await expect(amdCodes).toHaveText(Array(pricing[0].length).fill(code));
    }
  }
  assert.equal(
    getCanhMeSaleRelease(closing - 1).offers.vps[68],
    "FLASHDAY2026-VPS68",
  );
  releaseTime = closing;
  await salePage.clock.fastForward(
    closing - secondOpening - elapsedDuringAfternoon + 500,
  );
  if (showPageFlashSale) {
    await expect(sale.getByText("Đã kết thúc", { exact: true })).toHaveCount(6);
    await expect(saleTimer).toHaveAccessibleName("Flash Sale đã kết thúc");
    await expect(saleTimer.locator("strong")).toHaveText(Array(4).fill("00"));
  } else {
    await expect(sale).toHaveCount(0);
  }
  await expect(amdSale.locator(".cm-deal-card > a + div")).toHaveCount(0);
  await expect(amdSale.locator(".cm-deal-card > a")).toHaveCount(
    showAmd ? pricing[0].length : 0,
  );
  await expect(introCodes).toHaveCount(0);
  await expect(amdCodes).toHaveCount(0);
  await saleContext.close();

  assert.deepEqual(errors, []);
  console.log(
    "Canh Me: offer visibility, pricing and checkout, disclosures, images, 7 viewport widths, Axe and no-JavaScript rendering passed.",
  );
} finally {
  await browser.close();
}
