import { amdCloudPricingGid } from "./amd-cloud-server";
import { contactDetails } from "./contact";
import { links } from "./content";
import { dedicatedPricingGid } from "./dedicated-server";
import { platinumCloudPricingGid } from "./platinum-cloud-server";
import { cloudCatalog, vpsCatalog } from "./service-catalog";
import { goldPricingGid } from "./vps-gold";
import { linuxPricingGid } from "./vps-linux";
import type { BillingCycle } from "./vps-pricing";

/** Which portal plans a service shows. Prices and stock come from the portal. */
export type PlanSource = {
  gid: number;
  /** Three plans to show, by portal product id. */
  plans: readonly number[];
  /** The plan that the service page marks as popular. */
  highlighted: number;
  /** Slugs that belong to the line, when the group also holds other products. */
  slug?: RegExp;
  /** Keep a sold-out plan in the list instead of replacing it. */
  keepSoldOut?: boolean;
  /** Show the monthly rate of this term rather than the shortest one. */
  term?: BillingCycle;
};

export type HomeService = {
  id: string;
  name: string;
  /** The service page, opened on the line shown here. */
  href: string;
  short: string;
  description: string;
  facts: readonly string[];
  allPlans: string;
  /** Absent for Colocation, whose prices are declared in data/colocation. */
  source?: PlanSource;
  /** Footnote computed from the current prices. */
  offerNote?: "annual-discount" | "annual-cheaper" | "free-server";
  note?: string;
  noteHref?: string;
};

export type HomeServiceGroup = {
  /** Anchor of the tab panel. */
  id: string;
  name: string;
  shortName: string;
  detail?: string;
  all?: { label: string; href: string };
  services: readonly HomeService[];
};

const catalog = [...vpsCatalog, ...cloudCatalog];
function fromCatalog(id: string) {
  const service = catalog.find((item) => item.id === id);
  if (!service) throw new Error(`Unknown service ${id}`);
  return { id, name: service.name, href: service.href };
}

const linuxPlans: PlanSource = {
  gid: linuxPricingGid,
  plans: [15, 29, 30],
  highlighted: 29,
  // The group also holds custom quotes and a payment-test product.
  slug: /^plan-\d+-/i,
};
const platinumGid = 29;

export const defaultServiceNote = "Hỗ trợ 24/7";
export const serviceAdviceHref = contactDetails.zalo;

export const homeServiceGroups: readonly HomeServiceGroup[] = [
  {
    id: "dich-vu-vps",
    name: "VPS",
    shortName: "VPS",
    all: { label: "Xem tất cả VPS", href: links.vps },
    services: [
      {
        ...fromCatalog("vps-amd"),
        short: "Website và ứng dụng cần CPU mạnh",
        description:
          "Chạy trên AMD EPYC, hợp với website bán hàng, API và ứng dụng xử lý nhiều tác vụ cùng lúc.",
        facts: ["NVMe Gen 4, RAID 10", "Cổng mạng 1 Gbps", "Toàn quyền root"],
        allPlans: "Xem tất cả gói VPS AMD",
        source: { gid: 67, plans: [370, 372, 373], highlighted: 372 },
        note: "Dùng thử miễn phí",
        noteHref: links.trial,
      },
      {
        ...fromCatalog("vps-platinum"),
        href: `/vps-platinum/?gid=${platinumGid}`,
        short: "Không giới hạn băng thông",
        description:
          "Intel Xeon Platinum cho website doanh nghiệp và hệ thống cần truyền tải nhiều, không lo vượt băng thông.",
        facts: ["NVMe U.2", "Không giới hạn băng thông", "Toàn quyền root"],
        allPlans: "Xem tất cả gói Platinum",
        source: { gid: platinumGid, plans: [198, 191, 192], highlighted: 192 },
        offerNote: "annual-cheaper",
      },
      {
        ...fromCatalog("vps-linux"),
        short: "Giá thấp nhất để bắt đầu",
        description:
          "Môi trường Linux riêng để học, chạy website nhỏ, API hoặc công cụ self-host với chi phí thấp nhất.",
        facts: [
          "Ubuntu, Debian, AlmaLinux, Rocky",
          "Không giới hạn băng thông, 100 Mbps",
          "Toàn quyền root",
        ],
        allPlans: "Xem tất cả gói VPS Linux",
        source: linuxPlans,
      },
      {
        ...fromCatalog("vps-gold"),
        short: "Chọn máy chủ tại HCM hoặc Hà Nội",
        description:
          "Intel Xeon Gold cho website và cơ sở dữ liệu. Chọn vị trí gần khách truy cập của bạn.",
        facts: ["SSD NVMe", "Cổng mạng 1 Gbps", "Toàn quyền root"],
        allPlans: "Xem tất cả gói VPS Gold",
        source: {
          gid: goldPricingGid,
          plans: [129, 130, 131],
          highlighted: 131,
          keepSoldOut: true,
        },
      },
      {
        ...fromCatalog("vps-n8n"),
        short: "Cài sẵn n8n, tạo workflow ngay",
        description:
          "Chọn template có sẵn n8n khi tạo VPS, bỏ qua bước cài đặt và bắt đầu nối ứng dụng.",
        facts: [
          "Template n8n cài sẵn",
          "Dùng được trên mọi dòng VPS",
          "Dữ liệu nằm trên máy chủ của bạn",
        ],
        allPlans: "Xem VPS cài sẵn n8n",
        source: linuxPlans,
        note: "Giá theo dòng VPS Linux",
      },
      {
        ...fromCatalog("vps-vibe-coding"),
        short: "Mô tả ý tưởng, AI dựng sản phẩm",
        description:
          "VPS tích hợp EzyPlatform. Bạn mô tả bằng lời, AI dựng website và đưa lên chạy trên máy chủ của bạn.",
        facts: [
          "Triển khai 1 click",
          "Có domain dùng ngay",
          "Hỗ trợ mã nguồn EzyPlatform",
        ],
        allPlans: "Xem gói Vibe Coding",
        source: { gid: 98, plans: [525, 526, 527], highlighted: 526 },
        offerNote: "annual-discount",
      },
    ],
  },
  {
    id: "dich-vu-cloud",
    name: "Cloud Server",
    shortName: "Cloud",
    detail: "mạng 10 Gbps",
    all: { label: "Xem Cloud Server", href: links.cloud },
    services: [
      {
        ...fromCatalog("cloud-amd-gen3"),
        short: "Nhiều tác vụ đồng thời",
        description:
          "AMD EPYC thế hệ 3 cho website, API và ứng dụng cần xử lý nhiều tác vụ đồng thời.",
        facts: ["Cổng mạng 10 Gbps", "NVMe U.2", "Toàn quyền root"],
        allPlans: "Xem tất cả gói AMD Cloud",
        source: {
          gid: amdCloudPricingGid,
          plans: [235, 237, 238],
          highlighted: 237,
        },
      },
      {
        ...fromCatalog("cloud-platinum-gen2"),
        short: "Hệ thống doanh nghiệp",
        description:
          "Intel Xeon Platinum thế hệ 2 với nhiều mức CPU và RAM cho ứng dụng doanh nghiệp.",
        facts: ["Cổng mạng 10 Gbps", "NVMe U.2", "Toàn quyền root"],
        allPlans: "Xem tất cả gói Platinum Cloud",
        source: {
          gid: platinumCloudPricingGid,
          plans: [248, 250, 251],
          highlighted: 250,
        },
      },
    ],
  },
  {
    id: "dich-vu-may-chu",
    name: "Máy chủ riêng và chỗ đặt",
    shortName: "Máy chủ riêng",
    services: [
      {
        id: "dedicated",
        name: "Thuê máy chủ",
        href: links.dedicated,
        short: "Toàn bộ phần cứng là của bạn",
        description:
          "CPU, RAM và ổ cứng dành riêng cho website traffic lớn, database, ERP và CRM.",
        facts: [
          "Không giới hạn băng thông",
          "Chống DDoS",
          "Điều khiển từ xa qua KVM",
        ],
        allPlans: "Xem cấu hình máy chủ",
        source: {
          gid: dedicatedPricingGid,
          plans: [517, 519, 520],
          highlighted: 519,
          term: "biennially",
        },
        offerNote: "free-server",
      },
      {
        id: "colocation",
        name: "Colocation",
        href: links.colocation,
        short: "Bạn có máy, cần chỗ đặt",
        description:
          "Đặt máy chủ của bạn tại datacenter ở Hà Nội hoặc TP. Hồ Chí Minh, từ 1U đến tủ rack riêng.",
        facts: [
          "Không giới hạn băng thông",
          "Đường truyền up to 40 Gbps",
          "Điện và làm mát tại datacenter",
        ],
        allPlans: "Tư vấn chỗ đặt",
      },
    ],
  },
];
