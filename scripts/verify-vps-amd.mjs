import fs from "node:fs/promises";
import path from "node:path";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { loadProjectModule } from "./load-project-typescript.mjs";
import { readSchemaNodes } from "./schema-helpers.mjs";

// TEST_BASE_URL: bản build. AMD_QA_DEV_BASE_URL: `next dev`, cho các trạng thái
// không có trên trang thật (chưa tải được giá, hết hàng); bỏ trống thì bỏ qua.
const base = process.env.TEST_BASE_URL || "http://localhost:3100";
const devBase = process.env.AMD_QA_DEV_BASE_URL;
const directory = "artifacts/vps-amd";
await fs.mkdir(directory, { recursive: true });

const { amdFaq } = loadProjectModule("src/data/vps-amd-faq.ts");
const { amdFits, amdNeeds, amdReviewOrder } = loadProjectModule(
  "src/data/vps-amd.ts",
);
const cycles = [
  ["monthly", 1, 0],
  ["quarterly", 3, 0],
  ["semiannually", 6, 0],
  ["annually", 12, 10],
  ["biennially", 24, 15],
  ["triennially", 36, 20],
];
const vnd = (value) =>
  `${new Intl.NumberFormat("vi-VN").format(Math.round(value))}đ`;
const plain = (text) => text.replace(/\s+/g, " ").trim();
const zalo = "https://zalo.me/2009180325727970604";

const response = await fetch(
  "https://support.interdata.vn/packages.php?gid=67",
  { signal: AbortSignal.timeout(20000) },
);
expect(response.status).toBe(200);
const { products } = await response.json();
const plans = products.map((product) => {
  const number = (pattern) => Number(product.description.match(pattern)[1]);
  const cpu = number(/(\d+)\s*vCPU/i);
  const ram = number(/(\d+)\s*GB\s*RAM/i);
  return {
    pid: product.pid,
    title: `${cpu} vCPU, ${ram} GB RAM`,
    disk: number(/(\d+)\s*GB\s*(?:SSD|NVMe)/i),
    soldOut:
      String(product.stockcontrol) === "true" &&
      Number(product.stocklevel) <= 0,
    price: (cycle) => Number(product.pricing.VND[cycle]),
    href: (cycle) => `${product.product_url}&billingcycle=${cycle}`,
  };
});
expect(plans).toHaveLength(14);
expect(products.map((product) => product.slug)).toEqual(
  plans.map((_, index) => `plan-${index + 1}`),
);
// Gợi ý theo cấu hình phải khớp đúng các gói đang bán.
expect(amdFits.map(({ cpu, ram, disk }) => [cpu, ram, disk].join())).toEqual(
  plans.map(({ title, disk }) => [...title.match(/\d+/g), disk].join()),
);
const groupOf = (index) => (index < 4 ? 0 : index < 8 ? 1 : 2);
const lowest = vnd(
  Math.min(
    ...plans.filter((p) => !p.soldOut).map((plan) => plan.price("monthly")),
  ),
);

const browser = await chromium.launch();
async function open(options = {}, url = `${base}/vps-amd/`) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
    ...options,
  });
  // Chỉ kiểm tra trang này, không gọi GTM và các dịch vụ bên ngoài.
  await context.route("**/*", (route) =>
    route.request().url().startsWith(new URL(url).origin)
      ? route.continue()
      : route.abort(),
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !/ERR_FAILED/.test(message.text()))
      errors.push(message.text());
  });
  const result = await page.goto(url, { waitUntil: "load" });
  expect(result.status()).toBe(200);
  await page.evaluate(() => document.fonts.ready);
  return { page, errors, close: () => context.close() };
}
const slider = (page) => page.getByLabel("Kéo để chọn cấu hình bạn cần");
const panel = (page) => page.locator("[data-configurator]");
const bar = (page) => page.locator("[data-sticky-register]");
const visibleGroup = (page) => page.locator("[data-group-plans]:not([hidden])");
async function expectSelected(page, index, [cycle, months]) {
  const plan = plans[index];
  const price = vnd(plan.price(cycle) / months);
  for (const place of [panel(page), bar(page)]) {
    await expect(place).toContainText(price);
    await expect(place.locator("a")).toHaveAttribute("href", plan.href(cycle));
  }
  await expect(panel(page)).toHaveAttribute("data-pid", String(plan.pid));
  await expect(bar(page)).toContainText(plan.title);
  await expect(slider(page)).toHaveValue(String(index));
  await expect(slider(page)).toHaveAttribute("aria-valuetext", plan.title);
  await expect(
    visibleGroup(page).locator(`[data-pid="${plan.pid}"]`),
  ).toHaveCount(1);
}

const checks = {
  async html() {
    const html = await (await fetch(`${base}/vps-amd/`)).text();
    const { page, errors, close } = await open({ javaScriptEnabled: false });
    await expect(page).toHaveTitle(
      `VPS AMD EPYC Từ ${lowest}/Tháng, Ổ NVMe Gen 4`,
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      `Thuê VPS AMD EPYC Gen 2/3 từ ${lowest}/tháng: ổ NVMe Gen 4, cổng mạng 1 Gbps, toàn quyền root, có máy sau 1–3 phút. Xem giá 14 gói và dùng thử 5 ngày.`,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://interdata.vn/vps-amd/",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://interdata.vn/vps-amd/",
    );
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(
      `VPS AMD EPYC từ ${lowest}/tháng`,
    );
    await expect(page.locator("main article[data-pid]")).toHaveCount(14);
    for (const plan of plans)
      expect(html).toContain(vnd(plan.price("annually") / 12));
    await expect(
      page.locator("main a[href='/cam-ket-chat-luong-dich-vu/']"),
    ).toHaveCount(1);
    await expect(page.locator("#cau-hoi details")).toHaveCount(9);
    await expect(page.locator("#cau-hoi details h3")).toHaveText(
      amdFaq.map((item) => item.question),
    );
    // Dữ liệu FAQ có cấu trúc khớp với câu hỏi trên trang.
    const text = (value) => plain(value.replace(/<[^>]+>/g, ""));
    const nodes = await readSchemaNodes(page);
    const faq = nodes.find((node) =>
      [node["@type"]].flat().includes("FAQPage"),
    );
    expect(
      faq.mainEntity.map((item) => [item.name, text(item.acceptedAnswer.text)]),
    ).toEqual(amdFaq.map((item) => [item.question, text(item.answer)]));
    expect(
      (
        await page.locator("main figcaption strong + span").allTextContents()
      ).slice(0, 8),
    ).toEqual(amdReviewOrder);

    // VPS AMD chỉ đặt tại TP.HCM; Hà Nội chỉ được nhắc ở cột VPS Platinum.
    expect(
      (await page.locator("main").textContent()).match(
        /[^.]{0,12}Hà Nội[^.]{0,10}/g,
      ),
    ).toEqual([expect.stringContaining("1 tháng (Hà Nội: 3 tháng)")]);
    // VPS AMD chạy cả hai thế hệ CPU; không chỗ nào chỉ nhắc Gen 3.
    for (const word of [
      "Zen 3",
      "7763",
      "19%",
      "3,5 GHz",
      "G2&G3",
      "G2&amp;G3",
    ])
      expect(html, word).not.toContain(word);
    const main = plain(await page.locator("main").innerHTML());
    expect(
      main
        .replaceAll("&nbsp;", " ")
        .replace("VPS AMD chạy EPYC Gen 2 hay Gen 3?", ""),
    ).not.toMatch(/Gen 3|thế hệ 3/i);
    await expect(
      page
        .locator("main tbody tr", { hasText: "CPU" })
        .nth(1)
        .locator("td")
        .first(),
    ).toHaveText("AMD EPYC Gen 2/3");
    expect(errors).toEqual([]);
    await close();
  },

  async prices() {
    const { page, errors, close } = await open();
    for (const [cycle, months, discount] of cycles) {
      const button = page.locator(`#bang-gia [data-months="${months}"]`);
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(button).toHaveText(
        `${months} tháng ${discount ? `−${discount}%` : ""}`,
      );
      for (const [index, plan] of plans.entries()) {
        const card = page.locator(`article[data-pid="${plan.pid}"]`);
        const content = plain(await card.textContent());
        expect(content).toContain(plan.title);
        expect(content).toContain(amdFits[index].fit);
        expect(content).toContain(`${vnd(plan.price(cycle) / months)}/tháng`);
        if (months > 1)
          expect(content).toContain(
            `Trả ${vnd(plan.price(cycle))} cho ${months} tháng`,
          );
        const saving = plan.price("monthly") * months - plan.price(cycle);
        expect(content.includes("Rẻ hơn")).toBe(saving > 0);
        if (saving) expect(content).toContain(`Rẻ hơn ${vnd(saving)}`);
        expect(await card.locator("a").getAttribute("href")).toBe(
          plan.soldOut ? zalo : plan.href(cycle),
        );
      }
    }
    expect(errors).toEqual([]);
    await close();
  },

  async selection() {
    const { page, errors, close } = await open();
    const annually = cycles[3];
    const groups = page.getByRole("group", { name: "Chọn nhóm gói" });
    await expectSelected(page, 2, annually);
    await expect(page.getByText("Bạn đang chọn", { exact: true })).toHaveCount(
      0,
    );

    await slider(page).focus();
    for (let index = 3; index < 14; index++) {
      await page.keyboard.press("ArrowRight");
      await expectSelected(page, index, annually);
      await expect(
        groups.getByRole("button").nth(groupOf(index)),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(
        page.locator(`article[data-pid="${plans[index].pid}"]`),
      ).toContainText("Bạn đang chọn");
      await expect(
        page.locator(`article[data-pid="${plans[2].pid}"]`),
      ).toContainText("Gói phổ biến");
    }
    await page.keyboard.press("Home");
    await expectSelected(page, 0, annually);
    await slider(page).fill("2");
    await expectSelected(page, 2, annually);
    await expect(page.getByText("Bạn đang chọn", { exact: true })).toHaveCount(
      0,
    );

    // Đổi nhóm không đổi gói đang chọn.
    await groups.getByRole("button").nth(2).click();
    await expect(visibleGroup(page).locator("article")).toHaveCount(6);
    await expect(slider(page)).toHaveValue("2");

    // Chu kỳ đổi ở khung kéo hay bảng giá thì nơi còn lại đổi theo.
    await panel(page).locator('[data-months="36"]').click();
    await expect(page.locator('#bang-gia [data-months="36"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.locator('#bang-gia [data-months="24"]').click();
    await expect(panel(page).locator('[data-months="24"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    for (const need of amdNeeds) {
      const index = amdFits.findIndex(
        ({ cpu, ram, disk }) =>
          cpu === need.cpu && ram === need.ram && disk === need.disk,
      );
      const card = page.getByRole("link", { name: need.title });
      await expect(card).toContainText(
        `${vnd(plans[index].price("biennially") / 24)}/tháng`,
      );
      await card.focus();
      await page.keyboard.press("Enter");
      await expectSelected(page, index, cycles[4]);
      await expect(page.locator("#pricing-title")).toBeInViewport();
    }
    const faq = page.locator("#cau-hoi details").nth(1);
    await faq.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(faq).toHaveAttribute("open", "");
    expect(
      await page
        .locator("main a[href^='#']")
        .evaluateAll((links) =>
          links
            .map((link) => link.getAttribute("href"))
            .filter((href) => !document.getElementById(href.slice(1))),
        ),
    ).toEqual([]);
    expect(errors).toEqual([]);
    await close();
  },

  async tracking() {
    const { page, errors, close } = await open({
      viewport: { width: 390, height: 900 },
    });
    await page.evaluate(() => {
      // Giữ trang lại, vẫn để sự kiện đi tới document.
      addEventListener("click", (event) => {
        if (event.target.closest("a[href^='http'], a[href^='tel']"))
          event.preventDefault();
      });
    });
    const events = () =>
      page.evaluate(() =>
        (window.dataLayer ?? []).filter((item) =>
          String(item.event).startsWith("vps_"),
        ),
      );
    const order = { event: "vps_order_click", billing_cycle: 12 };
    const expected = [];
    const click = async (link, event) => {
      await link.click();
      expected.push(event);
      expect(await events()).toEqual(expected);
    };
    const popular = `VPS AMD ${plans[2].title}`;
    await click(panel(page).locator("a"), {
      ...order,
      plan: popular,
      click_source: "configurator",
    });
    await click(page.locator(`article[data-pid="${plans[0].pid}"] a`), {
      ...order,
      plan: `VPS AMD ${plans[0].title}`,
      click_source: "pricing",
    });
    await click(bar(page).locator("a"), {
      ...order,
      plan: popular,
      click_source: "sticky_bar",
    });
    const contact = (channel) => ({ event: "vps_contact_click", channel });
    await click(
      page.locator("main a[href^='https://m.me']").first(),
      contact("trial"),
    );
    await click(page.locator(`#cau-hoi a[href="${zalo}"]`), contact("zalo"));
    await click(page.locator("#cau-hoi a[href^='tel:']"), contact("phone"));
    // Kéo thanh, đổi chu kỳ và bấm thẻ nhu cầu không tính là lượt đăng ký.
    await slider(page).fill("5");
    await panel(page).locator('[data-months="1"]').click();
    await page.getByRole("link", { name: "Media, streaming" }).click();
    expect(await events()).toEqual(expected);
    expect(errors).toEqual([]);
    await close();
  },

  async unavailable() {
    if (!devBase) return "SKIP unavailable and sold-out states (no dev server)";
    const fixture = path.resolve("src/app/(website)/amd-qa/page.tsx");
    expect(await fs.stat(path.dirname(fixture)).catch(() => null)).toBeNull();
    await fs.mkdir(path.dirname(fixture));
    try {
      await fs.writeFile(
        fixture,
        `import { AmdPage } from "@/components/vps-amd/amd-page";
import { vpsLines, type VpsPlansByLine } from "@/data/thue-vps";
import { parseVpsPlans } from "@/lib/vps-plan";
import { amdSeo } from "@/lib/vps-amd-seo";
import { getAllVpsPrices } from "@/lib/vps-pricing";
export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  const prices = await getAllVpsPrices(vpsLines.map((line) => line.gid));
  const plans = Object.fromEntries(vpsLines.map((line) => [line.key, parseVpsPlans(prices[line.gid])])) as VpsPlansByLine;
  if (state === "none") plans.amd = null;
  else plans.amd![0].soldOut = true;
  return <><p data-title>{amdSeo(plans.amd).title}</p><AmdPage plans={plans} /></>;
}
`,
      );
      // Gói 1 hết hàng: giá "từ" là của gói còn hàng rẻ nhất, nút chuyển sang Zalo.
      const sold = await open({}, `${devBase}/amd-qa/?state=sold`);
      const next = vnd(plans[1].price("monthly"));
      await expect(sold.page.locator("[data-title]")).toContainText(
        `Từ ${next}/Tháng`,
      );
      await expect(sold.page.locator("h1")).toContainText(`từ ${next}/tháng`);
      await expect(
        sold.page
          .getByRole("group", { name: "Chọn nhóm gói" })
          .getByRole("button")
          .first(),
      ).toContainText(`Từ ${vnd(plans[1].price("annually") / 12)}`);
      // Kéo ngay, không chờ trang chạy xong JavaScript.
      await slider(sold.page).fill("0");
      await expect(panel(sold.page)).toHaveAttribute(
        "data-pid",
        String(plans[0].pid),
      );
      for (const place of [
        panel(sold.page),
        bar(sold.page),
        sold.page.locator(`article[data-pid="${plans[0].pid}"]`),
      ]) {
        await expect(place.locator("a")).toContainText("Hết hàng, liên hệ");
        await expect(place.locator("a")).toHaveAttribute("href", zalo);
        await expect(place.locator("a")).not.toHaveAttribute("data-order-plan");
      }
      await sold.close();

      const context = await browser.newContext({
        viewport: { width: 390, height: 900 },
      });
      const page = await context.newPage();
      let recover = false;
      await page.route("**/api/vps-pricing/**", (route) =>
        recover ? route.continue() : route.fulfill({ status: 502, body: "{}" }),
      );
      await page.goto(`${devBase}/amd-qa/?state=none`, { waitUntil: "load" });
      await expect(page.locator("h1")).toHaveText("VPS AMD EPYC ");
      await expect(page.locator("[data-title]")).toHaveText(
        "VPS AMD EPYC, Ổ NVMe Gen 4",
      );
      const retry = page
        .locator("#bang-gia")
        .getByRole("button", { name: "Thử lại" });
      await expect(retry).toBeVisible();
      await page.waitForTimeout(1500);
      recover = true;
      await retry.click();
      await expect(page.locator("main article[data-pid]")).toHaveCount(14);
      await expect(page.locator("h1")).toContainText(lowest);
      await context.close();
    } finally {
      await fs.unlink(fixture);
      await fs.rmdir(path.dirname(fixture));
    }
  },
};

// Khung bao của chữ thật, không phải của thẻ chứa chữ.
const textRight = (locator) =>
  locator.evaluateAll((nodes) =>
    Math.max(
      ...nodes.flatMap((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()].map((rect) => rect.right);
      }),
    ),
  );
checks["floating contact"] = async () => {
  for (const [width, height] of [
    [320, 700],
    [360, 800],
    [390, 844],
    [640, 900],
    [768, 1024],
    [1100, 900],
    [1366, 768],
    [1399, 900],
    [1400, 900],
    [1440, 900],
  ]) {
    const { page, errors, close } = await open({ viewport: { width, height } });
    const contact = page.locator("[data-floating-contact]");
    const first = contact.locator("a").first();
    const canFocus = () =>
      first.evaluate((link) => {
        link.focus();
        const focused = document.activeElement === link;
        link.blur();
        return focused;
      });
    const overlaps = (target) =>
      target.evaluate((node) => {
        const a = node.getBoundingClientRect();
        const b = document
          .querySelector("[data-floating-contact]")
          .getBoundingClientRect();
        return (
          a.left < b.right &&
          a.right > b.left &&
          a.top < b.bottom &&
          a.bottom > b.top
        );
      });
    const hides = width < 1400;
    await panel(page).evaluate((node) =>
      node.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await expect(contact)[hides ? "toBeHidden" : "toBeVisible"]();
    expect(await canFocus(), `focus at ${width}px`).toBe(!hides);
    if (!hides) expect(await overlaps(panel(page))).toBe(false);
    // Cuộn qua khung thì nút hiện lại và nằm trên thanh đăng ký dính đáy.
    await page
      .locator("#bang-gia")
      .evaluate((node) =>
        node.scrollIntoView({ block: "start", behavior: "instant" }),
      );
    await expect(contact).toBeVisible();
    expect(await canFocus()).toBe(true);
    if (width <= 640)
      for (const index of [13, 2]) {
        await slider(page).fill(String(index));
        await page
          .locator("#bang-gia")
          .evaluate((node) =>
            node.scrollIntoView({ block: "start", behavior: "instant" }),
          );
        await expect(contact).toBeVisible();
        expect(await overlaps(bar(page)), `bar at ${width}px`).toBe(false);
      }
    // Cuộn ngược lên thì nút lại ẩn.
    await panel(page).evaluate((node) =>
      node.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await expect(contact)[hides ? "toBeHidden" : "toBeVisible"]();
    expect(errors).toEqual([]);
    await close();
  }
  // Không có JavaScript thì nút luôn hiện; trang khác không bị ảnh hưởng.
  const plain = await open({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  await expect(plain.page.locator("[data-floating-contact]")).toBeVisible();
  await plain.close();
  const other = await open(
    { viewport: { width: 390, height: 844 } },
    `${base}/thue-vps/`,
  );
  await expect(other.page.locator("[data-floating-contact]")).toBeVisible();
  await other.close();
};

for (const width of [
  320, 360, 390, 641, 768, 1020, 1021, 1100, 1199, 1200, 1264, 1439, 1440, 1920,
])
  checks[`layout ${width}px`] = async () => {
    const { page, errors, close } = await open({
      viewport: { width, height: 1000 },
    });
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      window.scrollTo(0, 0);
    });
    for (const index of [0, 1, 2]) {
      await page
        .getByRole("group", { name: "Chọn nhóm gói" })
        .getByRole("button")
        .nth(index)
        .click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    }
    // Gói lớn nhất có giá dài nhất: số liệu vẫn nằm trên một dòng.
    for (const index of [13, 2]) {
      await slider(page).fill(String(index));
      for (const value of await panel(page).locator("dd").all())
        expect((await value.boundingBox()).height).toBeLessThan(45);
    }
    // Giá trong nút nhóm nằm trên một dòng ở mọi chu kỳ.
    if (width <= 640)
      for (const [, months] of cycles) {
        await page.locator(`#bang-gia [data-months="${months}"]`).click();
        for (const button of await page
          .getByRole("group", { name: "Chọn nhóm gói" })
          .getByRole("button")
          .all()) {
          const price = button.locator("> span").last();
          expect((await price.boundingBox()).height).toBeLessThan(28);
          const box = await button.boundingBox();
          expect(await textRight(price)).toBeLessThan(box.x + box.width - 4);
        }
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        ).toBeLessThanOrEqual(0);
      }
    // Chữ của khối CPU dừng trước hình; từ 1020px trở xuống hình nằm dưới chữ.
    const cpu = page.locator("[aria-labelledby='amd-hardware-title']");
    const art = await cpu.evaluate((node) => {
      const box = node.getBoundingClientRect();
      const style = getComputedStyle(node, "::before");
      const size = parseFloat(style.width);
      return innerWidth >= 1440
        ? // Hình nền phủ kín khối, neo mép phải; đường mạch bắt đầu ở x = 852/1600.
          box.right - 748 * Math.max(box.width / 1600, box.height / 760)
        : // Hình riêng rộng 1000, đường mạch bắt đầu ở x = 85.
          box.right - parseFloat(style.right) - size + size * 0.085;
    });
    if (width > 1020)
      expect(await textRight(cpu.locator("li p"))).toBeLessThan(art);
    await expect(bar(page))[width <= 640 ? "toBeVisible" : "toBeHidden"]();
    for (const button of await page
      .getByRole("group", { name: "Chu kỳ thanh toán" })
      .getByRole("button")
      .all())
      expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await expect
      .poll(() =>
        page.locator("main img:visible").evaluateAll((images) =>
          images
            .filter((image) => {
              const box = image.getBoundingClientRect();
              return (
                box.left < innerWidth &&
                box.right > 0 &&
                (!image.complete || !image.naturalWidth)
              );
            })
            .map((image) => image.src),
        ),
      )
      .toEqual([]);
    const axe = await new AxeBuilder({ page })
      .include("main")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      axe.violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)]),
    ).toEqual([]);
    expect(errors).toEqual([]);
    await page.screenshot({
      path: `${directory}/${width}.png`,
      fullPage: true,
    });
    await close();
  };

try {
  // Thêm tên phần vào lệnh để chỉ chạy phần đó.
  const only = process.argv.slice(2);
  const names = Object.keys(checks).filter(
    (name) => !only.length || only.includes(name),
  );
  let failed = 0;
  // Bốn phần một lúc để không quá tải máy.
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let name = names.shift(); name; name = names.shift())
        try {
          console.log((await checks[name]()) || `PASS ${name}`);
        } catch (error) {
          failed++;
          console.error(`FAIL ${name}\n${error.stack}`);
        }
    }),
  );
  if (failed) process.exitCode = 1;
} finally {
  await browser.close();
}
