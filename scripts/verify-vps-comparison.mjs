import fs from "node:fs/promises";
import { chromium, expect } from "@playwright/test";

const base = process.env.TEST_BASE_URL || "http://localhost:3100";
const data = JSON.parse(await fs.readFile("src/data/vps-content.json", "utf8"));
const keys = ["amd", "platinum", "gold", "linux"];
const hrefs = ["/vps-amd/", "/vps-platinum/", "/vps-gold/", "/vps-linux/"];
const source = (criteria) =>
  data.comparison.rows.find((row) => row.criteria === criteria);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  expect((await page.goto(`${base}/thue-vps/`)).status()).toBe(200);
  const section = page.locator(
    'section[aria-labelledby="vps-comparison-title"]',
  );
  const links = section.locator("thead a");
  await expect(links).toHaveText([
    "VPS AMD",
    "VPS Platinum",
    "VPS Gold",
    "VPS Linux",
  ]);
  expect(
    await links.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("href")),
    ),
  ).toEqual(hrefs);
  const feed = await page.request.get(`${base}/api/vps-pricing/?gid=101`);
  const viettelPort = (await feed.json()).products[0].description
    .match(/(\d+)\s*(Mbps)/)
    .slice(1)
    .join(" ");
  const cells = (name) =>
    section.locator("tbody tr").filter({ hasText: name }).locator("td");
  await expect(cells("CPU")).toHaveText(keys.map((key) => source("CPU")[key]));
  await expect(cells("Cổng mạng")).toHaveText(
    keys.map(
      (key) =>
        source("Tốc độ truyền tải")[key].replace(" Network Port", "") +
        (key === "platinum" ? ` (Viettel: ${viettelPort})` : ""),
    ),
  );
  await expect(cells("Băng thông")).toHaveText(
    keys.map((key) =>
      source("Băng thông hàng tháng")[key].replace(" tùy gói", "/tháng"),
    ),
  );
  // Links are recognisable with a mouse and with the keyboard.
  const decoration = () =>
    links.first().evaluate((node) => getComputedStyle(node).textDecorationLine);
  expect(await decoration()).toBe("none");
  await links.first().hover();
  expect(await decoration()).toBe("underline");
  await page.mouse.move(0, 0);
  await section.getByRole("region").focus();
  await page.keyboard.press("Tab");
  await expect(links.first()).toBeFocused();
  expect(await decoration()).toBe("underline");
  // Phones scroll the table sideways, never the page.
  await page.setViewportSize({ width: 390, height: 900 });
  const scroller = section.getByRole("region");
  await expect(section.getByText(/^Vuốt ngang bảng/)).toBeVisible();
  await scroller.evaluate((node) => node.scrollTo({ left: 9999 }));
  await expect
    .poll(() => scroller.evaluate((node) => node.scrollLeft))
    .toBeGreaterThan(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  expect(errors).toEqual([]);
  console.log("PASS VPS comparison: content, links, focus, mobile scrolling");
} finally {
  await browser.close();
}
