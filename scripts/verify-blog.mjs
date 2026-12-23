import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { loadProjectModule } from "./load-project-typescript.mjs";

expect.configure({ timeout: 20000 });

const baseUrl = process.env.QA_BASE_URL || "http://localhost:3100";
const apiUrl = "https://admin.interdata.vn/wp-json/wp/v2/";
async function api(path) {
  const response = await fetch(`${apiUrl}${path}`, {
    signal: AbortSignal.timeout(15000),
  });
  assert.ok(response.ok);
  return response.json();
}
const [careerCategory] = await api("categories?slug=tuyen-dung&_fields=id");
const careerPosts = await api(
  `posts?categories=${careerCategory.id}&per_page=12&_fields=id`,
);
await fs.mkdir("artifacts/blog", { recursive: true });
const browser = await chromium.launch({
  ...(process.platform === "win32" ? { channel: "msedge" } : {}),
});
const context = await browser.newContext();
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const overflow = () =>
  page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
const results = [];
try {
  await page.setViewportSize({ width: 1440, height: 1000 });
  assert.equal(
    (
      await page.goto(`${baseUrl}/blog/`, { waitUntil: "domcontentloaded" })
    ).status(),
    200,
  );
  await expect(page.locator("main h1")).toHaveCount(1);
  for (const id of [
    "latest-title",
    "popular-title",
    "news-title",
    "promotions-title",
    "careers-title",
  ])
    await expect(page.locator(`#${id}`)).toBeVisible();
  await expect(page.locator("#careers article")).toHaveCount(
    Math.min(3, careerPosts.length),
  );
  await expect(
    page.locator("main article").first().locator("a").first(),
  ).toHaveAttribute("href", /^\/blog\/[^/]+\/$/);
  const postHref = "/blog/cach-va-php-tren-aapanel-directadmin-cloudpanel/";
  await page.locator("main details summary").click();
  assert.ok(
    (await page
      .locator("main nav[aria-label='Chuyên mục bài viết'] a")
      .count()) > 20,
  );
  const indexAxe = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    indexAxe.violations.map(({ id, nodes }) => ({
      id,
      elements: nodes.map((node) => node.target),
    })),
    [],
  );
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    assert.equal(await overflow(), false, `Index overflow ${width}`);
    results.push({ route: "index", width, overflow: false });
    if ([390, 1440].includes(width)) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `artifacts/blog/index-${width}.png` });
    }
  }
  await page.getByLabel("Tìm kiếm bài viết", { exact: true }).fill("VPS");
  await Promise.all([
    page.waitForURL(/q=VPS/),
    page.getByRole("button", { name: "Tìm kiếm" }).click(),
  ]);
  await expect(page.locator("#results-title")).toContainText("VPS");
  await expect(page.locator("main article")).toHaveCount(12);
  await page
    .locator(
      "main nav[aria-label='Chuyên mục bài viết'] a[href*='category=vps']",
    )
    .click();
  await expect(page).toHaveURL(/q=VPS&category=vps/);
  await expect(page.locator("#results-title")).toContainText("VPS");
  const firstIds = await page
    .locator("main article")
    .evaluateAll((nodes) => nodes.map((node) => node.dataset.postId));
  await page
    .getByRole("link", { name: "Trang tiếp theo", exact: true })
    .click();
  await expect(page).toHaveURL(/page=2/);
  const secondIds = await page
    .locator("main article")
    .evaluateAll((nodes) => nodes.map((node) => node.dataset.postId));
  assert.ok(
    !secondIds.some((id) => firstIds.includes(id)),
    "Pagination must load different API posts",
  );
  await page.goto(`${baseUrl}/blog/?q=zzq-no-result-9927`, {
    waitUntil: "domcontentloaded",
  });
  await expect(page.locator("main h3")).toHaveText("Chưa có bài viết phù hợp");
  await page.goto(`${baseUrl}/blog/?category=tuyen-dung`, {
    waitUntil: "domcontentloaded",
  });
  await expect(page.locator("main article")).toHaveCount(careerPosts.length);
  assert.deepEqual(
    await page
      .locator("main article")
      .evaluateAll((nodes) => nodes.map((node) => Number(node.dataset.postId))),
    careerPosts.map((post) => post.id),
  );
  await page.goto(`${baseUrl}/blog/tuyen-dung/`, {
    waitUntil: "domcontentloaded",
  });
  await expect(page).toHaveURL(/\/blog\/\?category=tuyen-dung/);
  await page.setViewportSize({ width: 1440, height: 1000 });
  const postResponse = await page.goto(`${baseUrl}${postHref}`, {
    waitUntil: "domcontentloaded",
  });
  assert.equal(postResponse.status(), 200);
  await expect(page.locator("main h1")).toHaveCount(1);
  assert.ok((await page.locator("article h2").count()) > 2);
  const toc = page.locator('aside nav[aria-label="Mục lục"] a');
  assert.ok((await toc.count()) > 2);
  assert.equal(
    await toc.count(),
    await page.locator("article [data-article-body] h2").count(),
  );
  await expect(page.locator('aside nav[aria-label="Mục lục"]')).toHaveCount(1);
  await expect(page.locator('article nav[aria-label="Mục lục"]')).toHaveCount(
    0,
  );
  await expect(page.locator("main > header img")).toHaveCount(0);
  await expect(
    page.locator("aside[data-has-toc] > :first-child"),
  ).toHaveAttribute("aria-label", "Mục lục");
  await expect(page.locator('article [data-article-cta="vps"]')).toHaveCount(1);
  await expect(page.locator('article [data-article-cta="cloud"]')).toHaveCount(
    1,
  );
  await expect(page.locator('article [data-article-cta="deals"]')).toHaveCount(
    1,
  );
  await expect(page.locator("article [data-article-cta-source]")).toHaveCount(
    3,
  );
  await expect(page.locator('article [data-article-cta="deals"]')).toHaveCSS(
    "background-image",
    /linear-gradient/,
  );
  await expect(
    page.locator('article [data-article-cta="vps"] [data-article-button]'),
  ).toHaveCSS("background-image", /linear-gradient/);
  await expect(
    page.locator('article [data-article-section="faq"]'),
  ).toHaveCount(1);
  const sourceArticle = await api(
    `posts?slug=${postHref.split("/").filter(Boolean).at(-1)}&_fields=content`,
  );
  const { parseDocument, DomUtils } = await import("htmlparser2");
  const original = parseDocument(sourceArticle[0].content.rendered);
  const sourcePlanBlocks = DomUtils.findAll(
    (node) => Object.hasOwn(node.attribs, "data-interdata-bf26-carousel"),
    original.children,
  );
  assert.ok(sourcePlanBlocks.length > 0, "The CMS post still has a UX Block");
  for (const block of sourcePlanBlocks) DomUtils.removeElement(block);
  await expect(
    page.locator(".interdata-plan-carousel, .interdata-bf26-plan-carousel"),
  ).toHaveCount(0);
  assert.doesNotMatch(
    await postResponse.text(),
    /interdata-(?:bf26-)?plan-carousel|data-interdata-bf26-carousel/,
  );
  const { blackFridayBannerVisibility } = loadProjectModule(
    "src/data/promotions.ts",
  );
  await expect(page.locator("article [data-blog-promotion]")).toHaveCount(
    blackFridayBannerVisibility.blog ? 1 : 0,
  );
  const amdTitle =
    "VPS AMD Hyper Speed - Xung Nhịp Cao 2.9GHz Base - Firewall 40Gbps";
  const { canhMePlatinumPerformanceDeal, ORIGINAL_PRICE_BY_PID } =
    loadProjectModule("src/components/canh-me/data.ts");
  const platinumTitle = canhMePlatinumPerformanceDeal.title;
  const showAmd = process.env.BLOG_BEST_PLANS_CAMPAIGN === "amd-hyper-speed";
  const plansTitle = showAmd ? amdTitle : platinumTitle;
  const hiddenPlansTitle = showAmd ? platinumTitle : amdTitle;
  const pricingResponse = await fetch(
    `https://support.interdata.vn/packages.php?gid=${showAmd ? 108 : canhMePlatinumPerformanceDeal.gid}`,
    { signal: AbortSignal.timeout(15000) },
  );
  assert.ok(pricingResponse.ok);
  const { products: expectedPlans } = await pricingResponse.json();
  let getAmdReferencePrices;
  if (showAmd) {
    const { getAmdProducts } = loadProjectModule("src/lib/vps-amd-pricing.ts");
    const { createAmdReferencePriceLookup } = loadProjectModule(
      "src/lib/black-friday-pricing.ts",
    );
    getAmdReferencePrices = createAmdReferencePriceLookup(await getAmdProducts());
  }
  await expect(
    page.getByRole("region", { name: hiddenPlansTitle }),
  ).toHaveCount(0);
  const plans = page.getByRole("region", { name: plansTitle });
  assert.ok(
    await plans.evaluate((section) => {
      const header = section.parentElement.previousElementSibling;
      return (
        header.matches("header") &&
        header.querySelector("h1") &&
        header.querySelector("p")
      );
    }),
    "Best Plans follows the post heading and description",
  );
  const planTrack = plans.locator("#blog-best-plans-track");
  const planCards = planTrack.locator(":scope > li");
  const planNameColor = await planCards
    .first()
    .getByRole("heading")
    .evaluate((heading) => getComputedStyle(heading).color);
  await expect(plans.getByRole("heading", { name: plansTitle })).toHaveCSS(
    "color",
    planNameColor,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(plans).toHaveCSS("border-top-color", planNameColor);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(planCards.locator("h3")).toHaveText(
    expectedPlans.map(({ name }) => name),
  );
  for (const [index, product] of expectedPlans.entries()) {
    const card = planCards.nth(index);
    await expect(card.getByRole("list", { name: "Cấu hình" })).toContainText(
      showAmd ? "FIREWALL 40 Gbps" : "Intel Xeon Scalable",
    );
    const featuredBadge = card.getByText(
      canhMePlatinumPerformanceDeal.featuredLabel,
      { exact: true },
    );
    await expect(featuredBadge).toHaveCount(
      !showAmd && product.pid === canhMePlatinumPerformanceDeal.featuredPid
        ? 1
        : 0,
    );
    const referencePrice = card.locator("p > del");
    let originalPrice = ORIGINAL_PRICE_BY_PID[product.pid]?.annually;
    if (getAmdReferencePrices) {
      const reference = getAmdReferencePrices(product).annually;
      assert.ok(reference, `Reference price is available for ${product.name}`);
      originalPrice = `${reference.amount.toLocaleString("vi-VN")}đ`;
    }
    if (originalPrice) {
      await expect(referencePrice).toContainText(`${originalPrice} / 1 năm`);
      await expect(referencePrice).toHaveCSS(
        "text-decoration-line",
        "line-through",
      );
      if (!showAmd) {
        await expect(referencePrice).toHaveAttribute(
          "title",
          "Giá gốc VPS Platinum Performance",
        );
      }
    } else {
      await expect(referencePrice).toHaveCount(0);
    }
    await expect(card.locator("p > strong")).toHaveText(
      `${Number(product.pricing.VND.annually).toLocaleString("vi-VN")}đ`,
    );
    await expect(card.locator("p > span")).toHaveText("/ 1 năm");
    await expect(
      card.getByRole("link", { name: `Đăng ký gói ${product.name}` }),
    ).toHaveAttribute("href", `${product.product_url}&billingcycle=annually`);
  }
  await expect(plans.getByText("Quà Tặng Chu Kỳ 3 Năm")).toHaveCount(0);
  const previousSlide = plans.getByRole("button", { name: "Nhóm gói trước" });
  const nextSlide = plans.getByRole("button", { name: "Nhóm gói tiếp theo" });
  await expect(plans.getByRole("status")).toHaveCount(0);
  await expect(planTrack).toHaveCSS("scrollbar-width", "none");
  const visiblePlanIds = () =>
    planTrack.evaluate((track) => {
      const bounds = track.getBoundingClientRect();
      return [...track.children]
        .filter((card) => {
          const rect = card.getBoundingClientRect();
          return rect.left >= bounds.left - 2 && rect.right <= bounds.right + 2;
        })
        .map((card) => card.dataset.planId);
    });
  const planIds = expectedPlans.map(({ pid }) => String(pid));
  const firstSlideIds = planIds.slice(0, 3);
  const lastSlideIds = planIds.slice(-3);
  await expect(previousSlide).toBeDisabled();
  await expect.poll(visiblePlanIds).toEqual(firstSlideIds);
  await nextSlide.click();
  await expect(nextSlide).toBeDisabled();
  await expect.poll(visiblePlanIds).toEqual(lastSlideIds);
  await previousSlide.click();
  await expect.poll(visiblePlanIds).toEqual(firstSlideIds);
  await planTrack.press("ArrowRight");
  await expect.poll(visiblePlanIds).toEqual(lastSlideIds);
  await planTrack.press("ArrowLeft");
  await expect.poll(visiblePlanIds).toEqual(firstSlideIds);
  await planTrack.blur();
  for (const element of DomUtils.findAll(
    (node) =>
      node.attribs.id === "ez-toc-container" ||
      node.name === "script" ||
      node.name === "style",
    original.children,
  ))
    DomUtils.removeElement(element);
  const originalParagraphs = DomUtils.findAll(
    (node) => node.name === "p",
    original.children,
  )
    .map((node) => DomUtils.textContent(node).replace(/\s+/g, " ").trim())
    .filter((text) => text && text !== "NỘI DUNG BÀI VIẾT");
  const renderedParagraphs = await page
    .locator('article[aria-label="Nội dung bài viết"] p')
    .allTextContents();
  for (const paragraph of originalParagraphs)
    assert.ok(
      renderedParagraphs.some(
        (text) => text.replace(/\s+/g, " ").trim() === paragraph,
      ),
      `Original paragraph retained: ${paragraph.slice(0, 70)}`,
    );
  const sourceHtml = await page.locator("[data-article-body]").innerHTML();
  assert.ok(!sourceHtml.includes("<!--"));
  for (const href of await toc.evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute("href")),
  ))
    assert.ok(
      (await page.locator(`[id=${JSON.stringify(href.slice(1))}]`).count()) > 0,
    );
  JSON.parse(
    await page.locator('main script[type="application/ld+json"]').textContent(),
  );
  assert.equal(
    await page
      .locator("article script, article [onclick], article [onerror]")
      .count(),
    0,
  );
  const postAxe = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    postAxe.violations.map(({ id, nodes }) => ({
      id,
      elements: nodes.map((node) => node.target),
    })),
    [],
  );
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const perSlide = width >= 1024 ? 3 : width >= 640 ? 2 : 1;
    await expect(previousSlide).toBeDisabled();
    const [trackBox, previousBox, nextBox] = await Promise.all([
      planTrack.boundingBox(),
      previousSlide.boundingBox(),
      nextSlide.boundingBox(),
    ]);
    await expect.poll(visiblePlanIds).toEqual(planIds.slice(0, perSlide));
    if (width < 640) {
      assert.ok(
        await plans.evaluate((section) => {
          const panel = section.getBoundingClientRect();
          const container = section.parentElement.getBoundingClientRect();
          return panel.left === container.left && panel.right === container.right;
        }),
        `Carousel fills the article container at ${width}px`,
      );
      assert.ok(
        previousBox.y >= trackBox.y + trackBox.height &&
          nextBox.y === previousBox.y &&
          Math.abs(
            (previousBox.x + nextBox.x + nextBox.width) / 2 -
              (trackBox.x + trackBox.width / 2),
          ) <= 2,
        `Carousel arrows are centered below the card at ${width}px`,
      );
      await nextSlide.click();
      await expect.poll(visiblePlanIds).toEqual([planIds[1]]);
      await previousSlide.click();
      await expect.poll(visiblePlanIds).toEqual([planIds[0]]);
      await page.evaluate(() => window.scrollTo(0, 0));
    } else {
      assert.ok(
        previousBox.x + previousBox.width / 2 <= trackBox.x &&
          nextBox.x + nextBox.width / 2 >= trackBox.x + trackBox.width,
        `Carousel arrows flank the track at ${width}px`,
      );
    }
    await expect(
      planCards.first().getByRole("list", { name: "Cấu hình" }),
    ).toHaveCSS("grid-template-columns", /^\d+(?:\.\d+)?px$/);
    const sidebar = await page.locator("aside[data-has-toc]").boundingBox();
    const article = await page
      .locator('article[aria-label="Nội dung bài viết"]')
      .boundingBox();
    if (width >= 960)
      assert.ok(
        sidebar.x + sidebar.width <= article.x,
        `Left sidebar at ${width}px`,
      );
    else
      assert.ok(
        sidebar.y + sidebar.height <= article.y,
        `Sidebar above article at ${width}px`,
      );
    assert.equal(await overflow(), false, `Post overflow ${width}`);
    assert.equal(
      await page
        .locator("article [data-article-cta-source]")
        .evaluateAll((panels) =>
          panels.some((panel) => panel.scrollWidth > panel.clientWidth + 1),
        ),
      false,
      `Source CTA content must not be clipped at ${width}px`,
    );
    if (width <= 600)
      await expect(page.locator('article [data-article-cta="vps"]')).toHaveCSS(
        "flex-direction",
        "column",
      );
    results.push({ route: "post", width, overflow: false });
    if ([390, 1440].includes(width))
      await page.screenshot({ path: `artifacts/blog/post-${width}.png` });
  }

  await page.goto(`${baseUrl}/blog/ra-mat-vps-amd-gen-2-hyper-speed/`, {
    waitUntil: "domcontentloaded",
  });
  const pricingTable = page.getByRole("table").filter({ hasText: "Giá/năm" });
  await expect(pricingTable).toBeVisible();
  const tableRegions = page.locator("article [data-article-table-scroll]");
  assert.ok(
    await tableRegions.evaluateAll((regions) =>
      regions.every((region) => {
        const article = region.closest("article").getBoundingClientRect();
        const table = region.querySelector("table").getBoundingClientRect();
        return (
          table.left === article.left && Math.abs(table.width - article.width) <= 1
        );
      }),
    ),
    "Blog tables fill the article column on desktop",
  );

  await page.setViewportSize({ width: 390, height: 844 });
  const pricingTableRegion = tableRegions.filter({ has: pricingTable });
  assert.ok(
    await pricingTableRegion.evaluate(
      (region) => region.scrollWidth > region.clientWidth,
    ),
    "A wide pricing table scrolls inside its container on mobile",
  );
  await pricingTableRegion.press("ArrowRight");
  await expect
    .poll(() => pricingTableRegion.evaluate((region) => region.scrollLeft))
    .toBeGreaterThan(0);
  assert.equal(
    await overflow(),
    false,
    "A wide blog table keeps the page width fixed",
  );

  const missing = await page.goto(`${baseUrl}/blog/no-such-post-9927/`, {
    waitUntil: "domcontentloaded",
  });
  // Next.js can send a 200 shell before notFound() resolves during streaming.
  assert.ok([200, 404].includes(missing.status()));
  await expect(page.locator("main h1")).toHaveText("Không tìm thấy bài viết");
  await expect(
    page.locator('meta[name="robots"][content*="noindex"]').first(),
  ).toBeAttached();
  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await noJs.newPage();
  await staticPage.goto(`${baseUrl}/blog/?category=tuyen-dung`, {
    waitUntil: "domcontentloaded",
  });
  await expect(staticPage.locator("main article")).toHaveCount(
    careerPosts.length,
  );
  await noJs.close();
  assert.deepEqual(errors, []);
  await fs.writeFile(
    "artifacts/blog/verification.json",
    JSON.stringify({ results, accessibility: "passed", errors }, null, 2),
  );
  console.log(
    `Blog UI: live posts, search, TOC, CTA, service UX Block removal, ${plansTitle} carousel, responsive layout and accessibility passed.`,
  );
} finally {
  await context.close();
  await browser.close();
}
