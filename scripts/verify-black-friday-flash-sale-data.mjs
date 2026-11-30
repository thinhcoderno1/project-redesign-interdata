import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import ts from "typescript";

function load(source, imports = {}) {
  const exports = {};
  new Function(
    "exports",
    "require",
    ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
      },
    }).outputText,
  )(exports, (name) => {
    assert(name in imports, `Unexpected import: ${name}`);
    return imports[name];
  });
  return exports;
}

const source = await fs.readFile("src/lib/black-friday-flash-sale.ts", "utf8");
const data = load(await fs.readFile("src/data/black-friday.ts", "utf8"), {
  "./vps-content.json": JSON.parse(
    await fs.readFile("src/data/vps-content.json", "utf8"),
  ),
  "./content": { links: { vps: "/thue-vps/", cloud: "/cloud-server/" } },
  "./promotions": load(await fs.readFile("src/data/promotions.ts", "utf8")),
  "./vps-pricing": {},
});
const publicSource = await fs.readFile(
  "src/data/black-friday-flash-sale.ts",
  "utf8",
);
const publicData = load(publicSource);
const {
  blackFridayFlashSaleFreeOffers: freeOffers,
  blackFridayFlashSaleGroups: groups,
} = publicData;
const discountOffers = groups.flatMap((group) => group.offers);
const vpsSpecs = "1 vCore - 2GB RAM - 20GB SSD";
const eveningVpsSpecs = "2 vCore - 2GB RAM - 30GB SSD";
const platinumSpecs = "Tối đa 4 vCPU - 8GB RAM - 80GB SSD";
const platinumCheckout =
  "https://support.interdata.vn/index.php?rp=/store/vps-platinum-viettel-hcm";
const expectedOffers = {
  freeAmd: {
    code: "CYBER26-VPS-QO7LFREE",
    checkoutHref: "https://support.interdata.vn/index.php?rp=/store/amd-g3-vps",
    specs: vpsSpecs,
    cycle: "3–12 tháng",
  },
  freePlatinum: {
    code: "CYBER26-VPS-ZI4CFREE",
    checkoutHref: platinumCheckout,
    specs: vpsSpecs,
    cycle: "3–12 tháng",
  },
  free: {
    code: "CYBER26-DOMAIN-TE8YFREE",
    checkoutHref: "https://support.interdata.vn/cart.php?a=add&domain=register",
    cycle: "1 năm",
  },
  vps99: {
    code: "CYBER26-VPS-CK5O1L99",
    checkoutHref: platinumCheckout,
    specs: vpsSpecs,
    cycle: "3–12 tháng",
  },
  vps70: {
    code: "CYBER26-VPS-WU2J9A70",
    checkoutHref: platinumCheckout,
    specs: platinumSpecs,
    cycle: "3–12 tháng",
  },
  vps60: {
    code: "CYBER26-VPS-WK3J8Q60",
    checkoutHref: platinumCheckout,
    specs: platinumSpecs,
    cycle: "3–12 tháng",
  },
};
const eveningCodes = {
  freeAmd: "BFCYBER26-VPS-QLCOOA0D",
  freePlatinum: "BFCYBER26-VPS-WK3JB0D",
  free: "CYBERFLASH26-MO5LAC0D",
  vps99: "BFCYBER26-VPS-ER3U8W99",
  vps70: "BFCYBER26-VPS-VA6Q4P70",
  vps60: "BFCYBER26-VPS-QE4M8O60",
};
const eveningOffers = Object.fromEntries(
  Object.entries(eveningCodes).map(([id, code]) => [
    id,
    { ...expectedOffers[id], code },
  ]),
);
for (const id of ["freeAmd", "freePlatinum", "vps99"]) {
  eveningOffers[id].specs = eveningVpsSpecs;
}
const unpublishedCodes = [
  "FLASHBF26-AMDFREE",
  "FLASHBF26-VPSFREE",
  "FLASHBF26-DOMAINFREE",
  "BF26-HOTDEAL99",
  "BF26-HOTDEAL70",
  "BF26-HOTDEAL60",
  "FLASH27-AMD0D",
  "FLASH27-FREE0D",
  "FLASH27-DOMAIN0D",
  "FLASHBF26-DEAL99",
  "FLASHBF26-DEAL70",
  "FLASHBF26-DEAL60",
  "FREEAMD-BF26FLASH",
  "FREEVPS27-BF26FLASH",
  "FREEDOMAIN-BF26FLASH",
  "VPS99-FLASHBF27",
  "VPS70-FLASHBF27",
  "VPS60-FLASHBF27",
  "VPS81-FLASHBF27",
  "VPS71-FLASHBF27",
  "VPS61-FLASHBF27",
  "CLOUD61-BF26FLASH27",
  "CLOUD51-BF26FLASH27",
  "CLOUD41-BF26FLASH27",
];
const containsReleaseDetails = (content) =>
  [
    ...Object.values(expectedOffers).map(({ code }) => code),
    ...Object.values(eveningCodes),
    ...unpublishedCodes,
    vpsSpecs,
    eveningVpsSpecs,
    platinumSpecs,
  ].some((detail) => content.includes(detail));
assert.equal(data.blackFridayFlashSale.mode, "preview");
const startsAt = "2026-11-30T15:00:00+07:00";
const nextStartsAt = "2026-11-30T20:00:00+07:00";
const endsAt = "2026-11-30T17:00:00.000Z";
assert.equal(data.blackFridayFlashSale.startsAt, nextStartsAt);
assert.equal(data.blackFridayFlashSale.endsAt, endsAt);
assert.deepEqual(data.blackFridayFlashSaleUpcomingDates, []);
const start = Date.parse(startsAt);
const nextStart = Date.parse(nextStartsAt);
const end = Date.parse(endsAt);
assert.equal(start, Date.parse("2026-11-30T08:00:00Z"));
assert.equal(nextStart, Date.parse("2026-11-30T13:00:00Z"));
const imports = {
  "server-only": {},
  "@/data/black-friday": data,
  "@/data/black-friday-flash-sale": publicData,
  "./flash-sale": load(await fs.readFile("src/lib/flash-sale.ts", "utf8")),
};
const { getBlackFridayFlashSaleRelease: release } = load(source, imports);
for (const now of [start - 1, start, start + 1, nextStart - 1]) {
  assert.deepEqual(release(now), {
    serverNow: now,
    startsAt: nextStartsAt,
    nextStartsAt: null,
    endsAt,
    status: "upcoming",
    offers: {},
  });
}
for (const now of [nextStart, nextStart + 1, end - 1]) {
  assert.deepEqual(release(now), {
    serverNow: now,
    startsAt: nextStartsAt,
    nextStartsAt: null,
    endsAt,
    status: "live",
    offers: eveningOffers,
  });
}
for (const now of [end, end + 1, end + 86400000]) {
  assert.deepEqual(release(now), {
    serverNow: now,
    startsAt: nextStartsAt,
    nextStartsAt: null,
    endsAt,
    status: "ended",
    offers: {},
  });
}
const openingRelease = load(source, {
  ...imports,
  "@/data/black-friday": {
    ...data,
    blackFridayFlashSale: { ...data.blackFridayFlashSale, startsAt },
    blackFridayFlashSaleUpcomingDates: [nextStartsAt],
  },
}).getBlackFridayFlashSaleRelease;
assert.deepEqual(openingRelease(start).offers, expectedOffers);
assert.deepEqual(openingRelease(nextStart).offers, eveningOffers);
assert.deepEqual(
  discountOffers.map(({ id }) => id),
  ["vps99", "vps70", "vps60"],
);
assert.deepEqual(
  discountOffers.map(({ discount }) => discount),
  [99, 70, 60],
);
assert(!containsReleaseDetails(publicSource));
assert(
  !/"(?:checkoutHref|specs|cycle|quantity)":/.test(JSON.stringify(publicData)),
);
assert.deepEqual(freeOffers, [
  {
    id: "freeAmd",
    plan: "VPS AMD",
  },
  {
    id: "freePlatinum",
    plan: "VPS Platinum",
  },
  {
    id: "free",
    plan: "tên miền .COM",
    subtitle: "Săn Tên Miền Đẹp Cho Thương Hiệu Của Bạn",
  },
]);
assert(discountOffers.every(({ plan }) => plan === "VPS Platinum"));
const hidden = load(source, {
  ...imports,
  "@/data/black-friday": {
    ...data,
    blackFridayFlashSale: { ...data.blackFridayFlashSale, mode: "hidden" },
  },
});
assert.deepEqual(hidden.getBlackFridayFlashSaleRelease(start).offers, {});
const invalid = load(source, {
  ...imports,
  "@/data/black-friday": {
    ...data,
    blackFridayFlashSale: { ...data.blackFridayFlashSale, startsAt: null },
  },
});
assert.deepEqual(invalid.getBlackFridayFlashSaleRelease(start).offers, {});
const scheduled = load(source, {
  ...imports,
  "@/data/black-friday": {
    ...data,
    blackFridayFlashSale: {
      mode: "scheduled",
      visibleFrom: "2026-11-30T14:00:00+07:00",
      startsAt,
      endsAt: "2026-11-30T16:00:00+07:00",
    },
  },
}).getBlackFridayFlashSaleRelease;
assert.equal(scheduled(start - 1).status, "upcoming");
assert.equal(scheduled(start).status, "live");
assert.deepEqual(scheduled(start).offers, expectedOffers);
assert.equal(scheduled(start + 3600000).status, "ended");
assert.deepEqual(scheduled(start + 3600000).offers, {});
const { GET } = load(
  await fs.readFile("src/app/api/black-friday-flash-sale/route.ts", "utf8"),
  {
    "@/lib/black-friday-flash-sale": {
      getBlackFridayFlashSaleRelease: () => release(nextStart - 1),
    },
  },
);
const response = GET(
  new Request(
    "http://localhost/api/black-friday-flash-sale/?now=9999999999999",
  ),
);
assert(response.headers.get("cache-control").includes("no-store"));
assert.equal(response.headers.get("cdn-cache-control"), "no-store");
assert.equal(response.headers.get("vercel-cdn-cache-control"), "no-store");
assert.deepEqual((await response.json()).offers, {});
if (process.argv.includes("--built")) {
  async function* files(directory) {
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) yield* files(file);
      else yield file;
    }
  }
  let checked = 0;
  for await (const file of files(".next/static")) {
    if (!/\.(?:js|map|json)$/.test(file)) continue;
    assert(
      !containsReleaseDetails(await fs.readFile(file, "utf8")),
      `Flash Sale code or configuration shipped in ${file}`,
    );
    checked++;
  }
  assert(checked > 0);
  const base = process.env.TEST_BASE_URL || "http://localhost:3100";
  for (const [format, headers] of [
    ["HTML", {}],
    ["RSC", { rsc: "1" }],
  ]) {
    const response = await fetch(`${base}/blackfriday/`, { headers });
    assert(response.ok, `Black Friday ${format} HTTP ${response.status}`);
    const content = await response.text();
    assert(
      !containsReleaseDetails(content),
      `Flash Sale code or configuration exposed in ${format}`,
    );
    assert(
      !/Chỉ (?:03|05|10) mã/i.test(content),
      `Flash Sale quantity exposed in ${format}`,
    );
  }
  console.log(
    `Flash Sale production privacy: ${checked} client assets and HTML/RSC contain no release codes or configurations.`,
  );
}
console.log(
  "Flash Sale data: 15H closure, 20H opening, round-specific offers and no-store response passed.",
);
