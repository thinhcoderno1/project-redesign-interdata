import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs/promises";
import sharp from "sharp";

const applications = [
  "Lưu Trữ Web",
  "Hạ Tầng Self-Host",
  "Triển Khai Ứng Dụng",
  "Ảo Hóa Máy Chủ",
];

const base = process.env.TEST_BASE_URL || "http://localhost:3100";
const output = "artifacts/hero-heading";
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch();
const results = [];
const overlap = (a, b) =>
  Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;

function checkHeadingParts(parts, gap, width) {
  expect(parts).toHaveLength(3);
  for (const part of parts) {
    expect(part.left).toBeGreaterThanOrEqual(0);
    expect(part.right).toBeLessThanOrEqual(width);
    expect(part.height).toBeCloseTo(parts[0].height, 1);
    if (width <= 639) {
      expect((part.left + part.right) / 2).toBeCloseTo(width / 2, 1);
    } else {
      expect(part.top).toBeCloseTo(parts[0].top, 1);
    }
  }
  for (let index = 1; index < parts.length; index++) {
    const spacing =
      width <= 639
        ? parts[index].top - parts[index - 1].bottom
        : parts[index].left - parts[index - 1].right;
    expect(spacing).toBeCloseTo(gap, 1);
  }
}

async function checkHeadingLayout(page) {
  const layout = await page.evaluate(() => {
    const row = document.querySelector("h1 .hero-heading-row");
    const parts = [...row.children].map((part) =>
      part.getBoundingClientRect().toJSON(),
    );
    return {
      parts,
      fontSize: getComputedStyle(document.querySelector("h1")).fontSize,
      gap: parseFloat(getComputedStyle(row).gap),
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    };
  });
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.width);
  checkHeadingParts(layout.parts, layout.gap, layout.width);
  if (layout.width <= 639) {
    expect(parseFloat(layout.fontSize)).toBeGreaterThanOrEqual(28);
    expect(parseFloat(layout.fontSize)).toBeLessThanOrEqual(40);
  }
  return layout;
}
async function checkRoll(page) {
  const roll = await page.evaluate(() => {
    const viewport = document.querySelector(".hero-applications");
    const incoming = viewport.querySelector("[data-active]");
    const outgoing = viewport.querySelector("[data-outgoing]");
    const animations = viewport.getAnimations({ subtree: true });
    if (!outgoing || animations.length !== 3) return null;
    animations.forEach((animation) => animation.pause());
    const duration = animations[0].effect.getTiming().duration;
    const from = outgoing.getBoundingClientRect().width;
    const to = incoming.getBoundingClientRect().width;
    const samples = [0, 0.25, 0.5, 0.75, 1].map((progress) => {
      animations.forEach((animation) => {
        animation.currentTime = duration * progress;
      });
      const y = (element) =>
        new DOMMatrixReadOnly(getComputedStyle(element).transform).m42;
      const whites = [
        document.querySelector(".hero-heading-prefix"),
        document.querySelector(".hero-heading-suffix"),
      ];
      const parts = [
        ...document.querySelector("h1 .hero-heading-row").children,
      ].map((element) => element.getBoundingClientRect().toJSON());
      return {
        progress,
        width: viewport.getBoundingClientRect().width,
        incomingY: y(incoming),
        outgoingY: y(outgoing),
        opacity: [incoming, outgoing, ...whites].map((element) =>
          Number(getComputedStyle(element).opacity),
        ),
        parts,
        gap: parseFloat(
          getComputedStyle(document.querySelector("h1 .hero-heading-row")).gap,
        ),
        whiteAnimations: whites.map(
          (element) => element.getAnimations().length,
        ),
        sameNodes: whites.every(
          (element, index) => element === window.headingWhiteNodes[index],
        ),
        viewportWidth: document.documentElement.clientWidth,
      };
    });
    animations.forEach((animation) => animation.play());
    return { duration, from, to, samples };
  });
  expect(roll).not.toBeNull();
  expect(roll.duration).toBeGreaterThanOrEqual(500);
  expect(roll.duration).toBeLessThanOrEqual(1000);
  expect(roll.samples[0].width).toBeCloseTo(roll.from, 1);
  expect(roll.samples[4].width).toBeCloseTo(roll.to, 1);
  expect(roll.samples[0].incomingY).toBeGreaterThan(0);
  expect(roll.samples[0].outgoingY).toBe(0);
  expect(roll.samples[2].incomingY).toBeGreaterThan(0);
  expect(roll.samples[2].incomingY).toBeLessThan(roll.samples[0].incomingY);
  expect(roll.samples[2].outgoingY).toBeLessThan(0);
  expect(roll.samples[4].incomingY).toBe(0);
  expect(roll.samples[4].outgoingY).toBeLessThan(roll.samples[2].outgoingY);
  for (const [index, sample] of roll.samples.entries()) {
    expect(sample.opacity).toEqual([1, 1, 1, 1]);
    expect(sample.sameNodes).toBe(true);
    expect(sample.whiteAnimations).toEqual([0, 0]);
    checkHeadingParts(sample.parts, sample.gap, sample.viewportWidth);
    if (index > 0) {
      const previous = roll.samples[index - 1].width;
      expect(
        (sample.width - previous) * Math.sign(roll.to - roll.from),
      ).toBeGreaterThanOrEqual(-0.1);
    }
  }
  return roll;
}
async function checkDiacritics(page, width) {
  await expect(page.locator(".hero-application[data-outgoing]")).toHaveCount(0);
  // Compare glyphs only: the current hero's decorative shadow extends beyond
  // the rolling viewport and is intentionally clipped with the moving text.
  const shadowOverride = await page.addStyleTag({
    content: ".hero-application { text-shadow: none !important; }",
  });
  const box = await page
    .locator(".hero-application[data-active]")
    .boundingBox();
  const clip = {
    x: Math.floor(box.x - 12),
    y: Math.floor(box.y - 12),
    width: Math.ceil(box.width + 24),
    height: Math.ceil(box.height + 24),
  };
  // The moving background makes the two shots differ; it is unrelated to the text.
  const canvasOverride = await page.addStyleTag({
    content: "[data-home-hero] canvas { visibility: hidden !important; }",
  });
  let rendered;
  let reference;
  try {
    rendered = await page.screenshot({ clip });
    const override = await page.addStyleTag({
      content:
        ".hero-applications { overflow: visible !important; clip-path: none !important; }",
    });
    reference = await page.screenshot({ clip });
    await override.evaluate((element) => element.remove());
  } finally {
    await canvasOverride.evaluate((element) => element.remove());
  }
  await shadowOverride.evaluate((element) => element.remove());
  const actualPixels = await sharp(rendered).removeAlpha().raw().toBuffer();
  const referencePixels = await sharp(reference).removeAlpha().raw().toBuffer();
  let lostPixels = 0;
  for (let index = 0; index < actualPixels.length; index += 3) {
    if (
      Math.max(
        ...[0, 1, 2].map((channel) =>
          Math.abs(
            actualPixels[index + channel] - referencePixels[index + channel],
          ),
        ),
      ) > 8
    )
      lostPixels++;
  }
  expect(
    lostPixels,
    "Vietnamese marks must match the same text with clipping completely removed",
  ).toBe(0);
  await fs.writeFile(
    `artifacts/hero-heading/diacritics-${width}.png`,
    rendered,
  );
  return {
    width,
    deviceScaleFactor: await page.evaluate(() => devicePixelRatio),
    lostPixels,
  };
}
try {
  for (const width of [
    320, 360, 375, 390, 414, 639, 640, 768, 959, 1024, 1199, 1440, 1920,
  ]) {
    const context = await browser.newContext({
      viewport: { width, height: 1100 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];
    const heroImageRequests = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (request.url().includes("hero-globe-racks"))
        heroImageRequests.push(request.url());
    });
    await page.goto(base, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const hero = page.locator("[data-home-hero]");
    const title = hero.locator("h1");
    const benefits = hero.getByRole("list", {
      name: "Lợi ích hạ tầng InterData",
    });
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(title).toHaveAccessibleName(
      `Giải Pháp ${applications.join(", ")} Vượt Trội`,
    );
    await expect(hero.locator(".hero-application[data-active]")).toHaveText(
      applications[0],
    );
    await expect(hero.locator(".hero-application")).toHaveText(applications);
    await checkHeadingLayout(page);
    await expect(benefits.locator(":scope > li")).toHaveCount(4);
    await expect(benefits).toContainText("240Gbps+");
    await expect(benefits).toContainText("L3-L4-L7-WAF");
    await expect(
      hero.getByRole("link", { name: "Dùng thử miễn phí", exact: true }),
    ).toHaveAttribute(
      "href",
      `https://m.me/interdata.com.vn?text=${encodeURIComponent("Tôi cần hỗ trợ đăng ký dùng thử!")}`,
    );
    const layout = await hero.evaluate((root) => {
      const rect = (element) => element.getBoundingClientRect().toJSON();
      const heading = root.querySelector("h1");
      const list = root.querySelector(
        'ul[aria-label="Lợi ích hạ tầng InterData"]',
      );
      const panels = root.querySelector('ul[aria-label="Nền tảng hạ tầng"]')
        .parentElement.parentElement;
      const visual = root.firstElementChild;
      const canvas = visual.querySelector(":scope > canvas");
      return {
        font: getComputedStyle(heading).fontFamily,
        fontSize: parseFloat(getComputedStyle(heading).fontSize),
        columns: getComputedStyle(list).gridTemplateColumns.split(" ").length,
        heading: rect(heading),
        accent: rect(heading.querySelector("span")),
        description: rect(heading.parentElement.nextElementSibling),
        actions: [...root.querySelectorAll("a")].map(rect),
        panels: [...panels.children].map(rect),
        benefits: rect(list),
        visual: rect(visual),
        canvas: canvas && {
          box: rect(canvas),
          ariaHidden: canvas.getAttribute("aria-hidden"),
          isFirstChild: canvas === visual.firstElementChild,
          // An untouched canvas is fully transparent; the scene is opaque.
          painted: [0.02, 0.5, 0.98].every(
            (x) =>
              canvas
                .getContext("2d")
                .getImageData(canvas.width * x, canvas.height * 0.5, 1, 1)
                .data[3] === 255,
          ),
        },
        scrollWidth: document.documentElement.scrollWidth,
        textOverflow: [...list.querySelectorAll("p")].flatMap((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          const cell = element.closest("li").getBoundingClientRect();
          return [...range.getClientRects()]
            .filter(
              (box) => box.right > cell.right + 1 || box.left < cell.left - 1,
            )
            .map(() => element.textContent);
        }),
      };
    });
    expect(layout.font).toContain("Be Vietnam Pro");
    expect(layout.fontSize).toBeGreaterThanOrEqual(10);
    expect(layout.fontSize).toBeLessThanOrEqual(54);
    expect(layout.columns).toBe(width <= 959 ? 2 : 4);
    expect(layout.accent.bottom).toBeLessThan(layout.description.top);
    expect(layout.scrollWidth).toBeLessThanOrEqual(width);
    expect(layout.textOverflow).toEqual([]);
    expect(layout.canvas).not.toBeNull();
    expect(layout.canvas.ariaHidden).toBe("true");
    expect(layout.canvas.isFirstChild).toBe(true);
    expect(layout.canvas.painted).toBe(true);
    for (const side of ["left", "right", "top", "bottom"])
      expect(layout.canvas.box[side]).toBeCloseTo(layout.visual[side], 0);
    expect(heroImageRequests).toHaveLength(0);
    expect(layout.benefits.top).toBeLessThan(layout.visual.bottom);
    expect(layout.benefits.bottom).toBeGreaterThan(layout.visual.bottom);
    for (const panel of layout.panels) {
      for (const action of layout.actions)
        expect(overlap(panel, action), `Panel overlaps CTA at ${width}px`).toBe(
          false,
        );
      expect(panel.bottom).toBeLessThan(layout.benefits.top);
    }
    expect(errors).toEqual([]);
    if ([390, 1440].includes(width)) {
      const accessibility = await new AxeBuilder({ page })
        .include("[data-home-hero]")
        .analyze();
      expect(accessibility.violations).toEqual([]);
      await page.screenshot({ path: `${output}/reference-${width}.png` });
      const explore = hero.getByRole("link", { name: "Khám phá hạ tầng" });
      await explore.focus();
      await expect(explore).toBeFocused();
      await explore.press("Enter");
      await expect(page).toHaveURL(/#ha-tang$/);
      await expect(page.locator("#ha-tang")).toBeInViewport();
    }
    results.push({
      width,
      fontSize: layout.fontSize,
      columns: layout.columns,
      errors,
    });
    await context.close();
  }
  for (const width of [320, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 960 },
      reducedMotion: "no-preference",
      deviceScaleFactor: width === 1440 ? 1.25 : 1,
    });
    const page = await context.newPage();
    await page.clock.install();
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    const heading = page.locator(".hero-heading");
    const active = page.locator(".hero-application[data-active]");
    await expect(heading).toHaveAttribute("data-running", "true");
    const start = applications.indexOf(await active.textContent());
    const originalBox = await page.locator("h1").boundingBox();
    const originalLine = await checkHeadingLayout(page);
    await page.evaluate(() => {
      window.headingWhiteNodes = [
        document.querySelector(".hero-heading-prefix"),
        document.querySelector(".hero-heading-suffix"),
      ];
    });
    for (let step = 1; step <= applications.length; step++) {
      await page.clock.fastForward(3200);
      await expect(active).toHaveText(
        applications[(start + step) % applications.length],
      );
      const roll = await checkRoll(page);
      results.push({ width, application: await active.textContent(), roll });
      if ((await active.textContent()) === applications[3]) {
        results.push({ diacritics: await checkDiacritics(page, width) });
      }
      expect(await page.locator("h1").boundingBox()).toEqual(originalBox);
      const line = await checkHeadingLayout(page);
      expect(line.fontSize).toBe(originalLine.fontSize);
      expect(line.gap).toBe(originalLine.gap);
      await expect(heading.locator("button")).toHaveCount(0);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(heading).toHaveAttribute("data-running", "false");
    await expect(heading.locator("button")).toHaveCount(0);
    expect(
      await active.evaluate(
        (element) => getComputedStyle(element).animationName,
      ),
    ).toBe("none");
    expect(
      await active.evaluate((element) => getComputedStyle(element).transform),
    ).toBe("none");
    await expect(page.locator(".hero-application[data-outgoing]")).toHaveCount(
      0,
    );
    const reduced = await active.textContent();
    await page.clock.fastForward(12800);
    await expect(active).toHaveText(reduced);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(heading).toHaveAttribute("data-running", "true");

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(heading).toHaveAttribute("data-running", "false");
    const offscreen = await active.textContent();
    await page.clock.fastForward(12800);
    await expect(active).toHaveText(offscreen);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.clock.runFor(500);
    await expect(heading).toHaveAttribute("data-running", "true");
    await expect(heading.locator("button")).toHaveCount(0);
    expect(
      (await new AxeBuilder({ page }).include("[data-home-hero]").analyze())
        .violations,
    ).toEqual([]);
    await page.screenshot({
      path: `artifacts/hero-heading/rotating-${width}.png`,
      animations: "disabled",
    });
    await page.setViewportSize({
      width: width === 320 ? 1440 : 320,
      height: 960,
    });
    await page.clock.runFor(500);
    await checkHeadingLayout(page);
    await page.setViewportSize({ width, height: 960 });
    await page.clock.runFor(500);
    await checkHeadingLayout(page);
    await context.close();
  }

  for (const width of [320, 1440]) {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width, height: 1100 },
    });
    await page.goto(base, { waitUntil: "networkidle" });
    await expect(page.locator("#hero-title")).toBeVisible();
    await expect(page.locator(".hero-application[data-active]")).toHaveText(
      applications[0],
    );
    await checkHeadingLayout(page);
    await expect(
      page.getByRole("list", { name: "Lợi ích hạ tầng InterData" }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.close();
  }
  await fs.writeFile(
    `${output}/results.json`,
    JSON.stringify(results, null, 2),
  );
  console.log(
    "Hero passed: 320–1920px, site typography, rotating Vietnamese heading, upward roll and width transitions, reduced motion, offscreen pause, four benefits, no overlap or overflow, background loading, CTA/anchor, keyboard focus, accessibility and no-JavaScript rendering.",
  );
} finally {
  await browser.close();
}
