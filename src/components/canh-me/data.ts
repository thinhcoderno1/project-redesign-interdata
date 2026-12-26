import type { PricingPeriod } from "@/lib/canh-me-pricing";
import { blackFridayPlatinumBestPlans } from "@/data/black-friday";
import { vpsPremiumOriginalPrices } from "@/data/vps-pricing";

const buyTwoGetOneStartsAt = Date.parse("2026-12-07T10:00:00+07:00");
const yearEndOfferStartsAt = Date.parse("2026-12-21T00:00:00+07:00");
export const yearEndOfferId = "tri-an-cuoi-nam-2026";
export const yearEndSignupId = "uu-dai-dang-ky-moi";
export const yearEndRenewalId = "uu-dai-khi-gia-han";
export const yearEndOfferEndsAt = Date.parse("2026-12-30T00:00:00+07:00");

export function shouldShowBuyTwoGetOne(now = Date.now()) {
  return now >= buyTwoGetOneStartsAt;
}

export function shouldShowYearEndOffer(now = Date.now()) {
  return now >= yearEndOfferStartsAt && now < yearEndOfferEndsAt;
}

export type DealHighlight = {
  label: string;
  icon:
    | "access"
    | "antiDdos"
    | "automation"
    | "bandwidth"
    | "billingCycle"
    | "discount"
    | "firewall"
    | "ipv4"
    | "network"
    | "processor"
    | "resources"
    | "storage"
    | "support"
    | "unlimitedBandwidth"
    | "uptime";
};

type ProgramDescription = {
  highlights: DealHighlight[];
  useCasesLead?: string;
  useCases: string;
  details?: string;
};

export type DealProgram = {
  id?: string;
  gid: number;
  eyebrow: string;
  navigationLabel?: string;
  vpsCard?: "amd" | "platinum" | "server";
  showFullSpecs?: boolean;
  hideCollapseToggle?: boolean;
  title: string;
  description: string | ProgramDescription;
  note?: string;
  checkoutWithProductUrl?: boolean;
  hidden?: boolean;
  pricingPeriod?:
    | "monthly"
    | "quarterly"
    | "semiannually"
    | "annually"
    | "biennially"
    | "triennially";
  pricingPeriods?: PricingPeriod[];
  defaultPricingPeriod?: PricingPeriod;
  showMonthlyEquivalentPrice?: boolean;
  hiddenProductPids?: number[];
  featuredPid?: number;
  featuredLabel?: string;
  featuredIndex?: number;
  gridColumns?: 2 | 3 | 4;
};

export function getDealProgramId({ id, gid }: DealProgram) {
  return id ?? `canhme-deal-${gid}`;
}

export const ORIGINAL_PRICE_BY_PID: Record<
  number,
  Partial<Record<PricingPeriod, string>>
> = {
  517: {
    monthly: "9.343.750 \u0111",
    quarterly: "26.910.000 \u0111",
    semiannually: "51.577.500 \u0111",
    annually: "98.670.000 \u0111",
    biennially: "179.400.000 \u0111",
    triennially: "269.100.000 \u0111",
  },
  518: {
    monthly: "11.437.500 \u0111",
    quarterly: "27.164.063 \u0111",
    semiannually: "32.940.000 \u0111",
    annually: "120.780.000 \u0111",
    biennially: "219.600.000 \u0111",
    triennially: "329.400.000 \u0111",
  },
  519: {
    monthly: "18.375.000 \u0111",
    quarterly: "52.920.000 \u0111",
    semiannually: "101.430.000 \u0111",
    annually: "194.040.000 \u0111",
    biennially: "352.800.000 \u0111",
    triennially: "529.200.000 \u0111",
  },
  520: {
    monthly: "28.471.875 \u0111",
    quarterly: "81.999.000 \u0111",
    semiannually: "157.164.750 \u0111",
    annually: "300.663.000 \u0111",
    biennially: "546.660.000 \u0111",
    triennially: "819.990.000 \u0111",
  },
  521: {
    annually: "3.573.600 \u0111",
    biennially: "6.750.000 \u0111",
    triennially: "9.529.600 \u0111",
  },
  522: {
    annually: "7.516.800 \u0111",
    biennially: "14.198.400 \u0111",
    triennially: "20.044.800 \u0111",
  },
  523: {
    annually: "14.956.800 \u0111",
    biennially: "29.078.400 \u0111",
    triennially: "42.364.800 \u0111",
  },
  512: {
    annually: "2.613.600 \u0111",
    biennially: "4.936.800 \u0111",
    triennially: "6.969.600 \u0111",
  },
  513: {
    annually: "7.516.800 \u0111",
    biennially: "14.198.400 \u0111",
    triennially: "20.044.800 \u0111",
  },
  514: {
    annually: "14.956.800 \u0111",
    biennially: "29.078.400 \u0111",
    triennially: "42.364.800 \u0111",
  },
  515: {
    annually: "28.272.000 \u0111",
    biennially: "55.056.000 \u0111",
    triennially: "80.352.000 \u0111",
  },
  505: {
    annually: "8.401.800 \u0111",
    biennially: "15.919.200 \u0111",
    triennially: "22.552.200 \u0111",
  },
  506: {
    annually: "17.806.800 \u0111",
    biennially: "33.739.200 \u0111",
    triennially: "47.797.200 \u0111",
  },
  507: {
    annually: "45.144.000 \u0111",
    biennially: "85.536.000 \u0111",
    triennially: "121.176.000 \u0111",
  },
  490: {
    quarterly: "726.000 \u0111",
  },
  491: {
    quarterly: "2.088.000 \u0111",
  },
  ...vpsPremiumOriginalPrices,
  529: {
    annually: "3.093.600 \u0111",
    biennially: "5.896.800 \u0111",
    triennially: "8.409.600 \u0111",
  },
  530: {
    annually: "7.908.000 \u0111",
    biennially: "15.144.000 \u0111",
    triennially: "21.708.000 \u0111",
  },
  531: {
    annually: "15.132.000 \u0111",
    biennially: "28.776.000 \u0111",
    triennially: "40.932.000 \u0111",
  },
  600: {
    annually: "2.853.600 \u0111",
    biennially: "5.416.800 \u0111",
    triennially: "7.689.600 \u0111",
  },
  601: {
    annually: "8.476.800 \u0111",
    biennially: "16.118.400 \u0111",
    triennially: "22.924.800 \u0111",
  },
  602: {
    annually: "17.232.000 \u0111",
    biennially: "32.976.000 \u0111",
    triennially: "47.232.000 \u0111",
  },
  603: {
    annually: "33.997.100 \u0111",
    biennially: "64.594.600 \u0111",
    triennially: "91.792.300 \u0111",
  },
};

export const blackFridayPlatinumDeal: DealProgram = {
  id: "canhme-platinum-clone",
  gid: 105,
  hidden: true,
  eyebrow: `${blackFridayPlatinumBestPlans.title} 2026`,
  navigationLabel: "VPS Platinum Black Friday",
  vpsCard: "platinum",
  title: blackFridayPlatinumBestPlans.subtitle,
  description: {
    highlights: [
      { label: blackFridayPlatinumBestPlans.cpu, icon: "processor" },
      { label: blackFridayPlatinumBestPlans.storage, icon: "storage" },
      { label: "Network 1Gbps", icon: "network" },
      { label: "Firewall 120Gbps", icon: "firewall" },
    ],
    useCasesLead: "Đáp ứng đa dạng nhu cầu",
    useCases:
      "triển khai Website, Web Server, Tools, Software, CRM và các ứng dụng khác.",
  },
  pricingPeriods: blackFridayPlatinumBestPlans.cycles.map(({ key }) => key),
  featuredPid: blackFridayPlatinumBestPlans.featuredPid,
  featuredLabel: blackFridayPlatinumBestPlans.featuredLabel,
};

export const canhMeAmdGid = 108;
export const canhMePlatinumPerformanceGid = 109;
export const canhMePlatinumPerformanceStore =
  "https://support.interdata.vn/index.php?rp=/store/platinum-performance-2026";

export const canhMePlatinumPerformanceDeal: DealProgram = {
  id: "canhme-platinum-performance-2026",
  gid: canhMePlatinumPerformanceGid,
  eyebrow: "PLATINUM PERFORMANCE 2026",
  navigationLabel: "VPS Platinum Performance",
  vpsCard: "platinum",
  showFullSpecs: true,
  gridColumns: 4,
  pricingPeriods: ["annually", "biennially", "triennially"],
  checkoutWithProductUrl: true,
  featuredPid: 601,
  featuredLabel: "Đăng ký nhiều",
  title: "VPS HIỆU SUẤT CAO - TIẾT KIỆM ĐẾN 68%",
  description: {
    highlights: [
      { label: "CPU Intel Thế Hệ Mới", icon: "processor" },
      { label: "NVMe U.2 Gen 4", icon: "storage" },
      { label: "Unlimited Bandwidth", icon: "unlimitedBandwidth" },
      { label: "Gia Hạn Không Đổi Giá", icon: "billingCycle" },
    ],
    useCasesLead: "Best Value Plans",
    useCases:
      "cho hạ tầng số doanh nghiệp - Bình ổn giá và hỗ trợ chuyển đổi số - Hạ tầng ổn định, hỗ trợ tận tâm 24/7 nhanh chóng. Tối ưu cho Website, Web App, Docker, Tool, Ứng dụng doanh nghiệp, AI Agent, Automation đa workflow,...",
  },
  note: "Ưu đãi có hạn - Chương trình có thể kết thúc sớm",
};

const GID_ORDER = [
  canhMeAmdGid,
  blackFridayPlatinumDeal.gid,
  100,
  97,
  95,
  93,
  89,
  canhMePlatinumPerformanceGid,
  87,
  96,
  92,
] as const;

export type PressItem = {
  tag: string;
  title: string;
  desc: string;
};

export type PressArticle = {
  href: string;
  thumb: string;
  partnerLogo: string;
  title: string;
};

const deals: DealProgram[] = [
  blackFridayPlatinumDeal,
  {
    id: "canhme-amd",
    gid: canhMeAmdGid,
    hidden: true,
    eyebrow: "VPS AMD GEN 2 HYPER SPEED",
    navigationLabel: "VPS AMD Hyper Speed",
    vpsCard: "amd",
    pricingPeriods: ["annually", "biennially", "triennially"],
    checkoutWithProductUrl: true,
    featuredPid: 595,
    featuredLabel: "Đăng ký nhiều",
    title: "HIỆU NĂNG BỨT PHÁ - TỐI ƯU CHI PHÍ",
    note: "Có thể kết thúc sớm, do số lượng ưu đãi có hạn",
    description: {
      highlights: [
        { label: "AMD 2.9GHz Base", icon: "processor" },
        { label: "NVMe U.2 Gen 4", icon: "storage" },
        { label: "Firewall 40Gbps", icon: "firewall" },
        { label: "Uptime 99.9%", icon: "uptime" },
      ],
      useCases:
        "Website, Web App, Database, Docker, Automation đa workflow, ứng dụng doanh nghiệp,... và các tác vụ yêu cầu hiệu năng xử lý cao.",
    },
  },
  {
    gid: 93,
    hidden: true,
    pricingPeriods: ["annually", "biennially", "triennially"],
    featuredIndex: 1,
    eyebrow: "CLOUD-DAY BY INTERDATA 2026",
    title: "AMD EPYC HIỆU NĂNG CAO - TIẾT KIỆM ĐẾN 81%",
    description:
      "Sở hữu ngay hạ tầng AMD EPYC hiệu năng cao, tiết kiệm đến 81% chi phí. Đăng ký từ 2 năm trở lên được tặng 1 năm sử dụng và 500GB S3 Storage. Trang bị SSD NVMe U.2 Gen4 tốc độ cao, phù hợp cho website traffic lớn, ứng dụng doanh nghiệp và hệ thống cần tài nguyên ổn định.",
  },
  // {
  //   gid: 91,
  //   pricingPeriod: 'monthly',
  //   featuredIndex: 1,
  //   gridColumns: 3,
  //   eyebrow: 'INTER DEDI POWER SERIES 2026',
  //   title: 'DEDICATED SERVER CẤU HÌNH CAO – TẶNG SERVER KHI ĐĂNG KÝ 3 NĂM',
  //   description:
  //     'Tối ưu hiệu năng với Dedicated Server cấu hình cao, băng thông lớn, Anti DDoS và hạ tầng Datacenter đạt chuẩn. Toàn bộ tài nguyên dành riêng cho doanh nghiệp của bạn.',
  // },
  canhMePlatinumPerformanceDeal,
  {
    gid: 96,
    pricingPeriod: "monthly",
    pricingPeriods: [
      "monthly",
      "quarterly",
      "semiannually",
      "annually",
      "biennially",
      "triennially",
    ],
    defaultPricingPeriod: "biennially",
    showMonthlyEquivalentPrice: true,
    hiddenProductPids: [518],
    featuredPid: 519,
    gridColumns: 3,
    eyebrow: "INTER DEDI POWER SERIES 2026",
    navigationLabel: "Dedicated Server",
    vpsCard: "server",
    title: "DEDICATED SERVER CẤU HÌNH CAO – TẶNG SERVER KHI ĐĂNG KÝ 3 NĂM",
    description: {
      highlights: [
        { label: "Tài nguyên riêng", icon: "resources" },
        { label: "Băng thông lớn", icon: "bandwidth" },
        { label: "Anti-DDoS", icon: "antiDdos" },
      ],
      useCases: "ứng dụng doanh nghiệp và hệ thống cần máy chủ riêng.",
      details:
        "Máy chủ cấu hình cao đặt tại datacenter đạt chuẩn, toàn bộ tài nguyên dành riêng cho doanh nghiệp.",
    },
  },
  {
    gid: 92,
    hidden: true,
    featuredIndex: 3,
    eyebrow: "InterData Day - VPS AMD hiệu năng cao",
    title: "Hạ tầng mạnh mẽ - vận hành tự tin",
    description:
      "Tăng tốc website, app và hệ thống trực tuyến với giải pháp VPS AMD dùng CPU AMD 7H12 mạnh mẽ, SSD NVMe U.2 siêu tốc độ, cùng dung lượng băng thông không giới hạn. Cấu hình đa dạng từ cơ bản đến doanh nghiệp với mức chi phí tối ưu, phù hợp cho nhu cầu vận hành liên tục, xử lý đa tác vụ và mở rộng tài nguyên linh hoạt khi cần.",
  },
  {
    gid: 95,
    hidden: true,
    pricingPeriods: ["annually", "biennially", "triennially"],
    featuredIndex: 1,
    eyebrow: "BD CLOUD PERFORMANCE 2026",
    title: " CLOUD SERVER HIỆU NĂNG CAO - TIẾT KIỆM ĐẾN 80%",
    description:
      "Nâng tầm hạ tầng doanh nghiệp với Cloud Server thế hệ mới - tiết kiệm lên đến 80% chi phí và bảo đảm an toàn dữ liệu tuyệt đối trên hệ thống CEPH Storage cao cấp.",
  },
  {
    gid: 89,
    hidden: true,
    pricingPeriod: "quarterly",
    pricingPeriods: ["quarterly"],
    gridColumns: 2,
    eyebrow: "VPS/Cloud Server - Best Value Plans",
    navigationLabel: "Best Value Plans",
    vpsCard: "server",
    title: "Hiệu năng vượt trội - tiết kiệm đến 60%",
    description: {
      highlights: [
        { label: "Docker & n8n", icon: "automation" },
        { label: "Hỗ trợ 24/7", icon: "support" },
        { label: "Chu kỳ 3 tháng", icon: "billingCycle" },
      ],
      useCases:
        "web app PHP, .NET, cơ sở dữ liệu SQL và quy trình tự động hóa.",
      details:
        "Chọn cấu hình theo ngân sách để đưa ứng dụng lên mạng hoặc chạy các công cụ như OpenClaw.",
    },
  },
  {
    gid: 100,
    hidden: true,
    pricingPeriods: ["annually", "biennially", "triennially"],
    featuredPid: 530,
    gridColumns: 3,
    eyebrow: "INTER PLATINUM SERIES 2026",
    title: "VPS PLATINUM HIỆU SUẤT CAO - SIÊU TIẾT KIỆM",
    description:
      "Bứt phá hiệu suất với INTER PLATINUM SERIES 2026 với nền tảng hạ tầng CPU Intel Platinum, SSD NVMe U.2 tốc độ cao và đường truyền 300 Mbps. Cấu hình mạnh, tài nguyên lớn, băng thông không giới hạn, giữ nguyên giá khi gia hạn, đáp ứng hiệu năng từ website, ứng dụng đến các hệ thống doanh nghiệp.",
  },
  {
    gid: 87,
    pricingPeriods: ["annually", "biennially", "triennially"],
    featuredIndex: 1,
    eyebrow: "VPS Hiệu Năng Cao Cho Developer & Business",
    navigationLabel: "VPS Premium",
    vpsCard: "server",
    showFullSpecs: true,
    hideCollapseToggle: true,
    title: "Hiệu năng vượt trội - tối ưu chi phí",
    description: {
      highlights: [
        { label: "Cấu Hình Cao", icon: "processor" },
        { label: "Tối Ưu Chi Phí", icon: "discount" },
        { label: "Ổn Định", icon: "uptime" },
      ],
      useCasesLead: "Best Value Plans",
      useCases:
        "giúp bạn tối đa hóa tài nguyên trong ngân sách đầu tư. Phù hợp để chạy website, công cụ làm việc, ứng dụng nội bộ và dịch vụ tự lưu trữ (self-host).",
    },
  },
  {
    gid: 97,
    hidden: true,
    pricingPeriods: ["annually", "biennially", "triennially"],
    featuredIndex: 1,
    eyebrow: "BEST PLAN - REAL CLOUD 2026",
    title: "CLOUD SERVER HIỆU NĂNG CAO - TIẾT KIỆM ĐẾN 81%",
    description:
      "Tăng cường hiệu suất website, ứng dụng và hệ thống với Cloud Server hiệu năng cao, lưu trữ NVMe U.2 cùng đường truyền ổn định 300–400 Mbps. An toàn dữ liệu nhờ cơ chế lưu trữ phân tán, HA sẵn sàng cao giúp uptime 99.99%. Gia hạn không tăng giá — tối ưu chi phí, an tâm vận hành dài hạn.",
  },
];

export const visibleDeals = GID_ORDER.flatMap((gid) =>
  deals.filter((deal) => deal.gid === gid && !deal.hidden),
);

export const press: PressItem[] = [
  {
    tag: "TECHMAG",
    title: "InterData và bài toán tối ưu chi phí hạ tầng cho doanh nghiệp trẻ",
    desc: "InterData giúp doanh nghiệp trẻ tối ưu chi phí với hạ tầng mạnh mẽ, linh hoạt và ổn định.",
  },
  {
    tag: "VIETDIGITAL",
    title: "Giải pháp VPS, Cloud Server linh hoạt cho thời đại số",
    desc: "Các giải pháp VPS và Cloud Server của InterData đáp ứng nhu cầu triển khai nhanh và mở rộng dễ dàng.",
  },
  {
    tag: "DEVCOMMUNITY",
    title:
      "InterData được nhiều developer lựa chọn nhờ hiệu năng và hỗ trợ tốt",
    desc: "Hiệu năng ổn định, hạ tầng tại Việt Nam và hỗ trợ 24/7 là điểm cộng lớn của InterData.",
  },
  {
    tag: "BUSINESS INSIGHT",
    title: "Xu hướng chuyển dịch lên hạ tầng cloud tại Việt Nam",
    desc: "Nhiều doanh nghiệp Việt đang chuyển dịch lên cloud để tăng hiệu quả vận hành và tiết kiệm chi phí.",
  },
  {
    tag: "STARTUP NEWS",
    title: "Hạ tầng giá tốt giúp startup tăng tốc sản phẩm",
    desc: "Chi phí hợp lý và khả năng mở rộng linh hoạt giúp các startup rút ngắn thời gian ra mắt sản phẩm.",
  },
  {
    tag: "CLOUD TODAY",
    title: "Anti-DDoS và uptime 99.99% - tiêu chuẩn mới cho VPS Việt",
    desc: "InterData đầu tư mạnh vào bảo mật và độ ổn định, đáp ứng yêu cầu khắt khe của khách hàng.",
  },
];

export const PRESS: PressArticle[] = [
  {
    href: "https://baoangiang.com.vn/vps-interdata-giai-phap-may-chu-ao-toi-uu-hieu-suat-va-chi-phi-a475417.html",
    thumb: "/press/thumb-angiang.png",
    partnerLogo: "/press/baoangiang.png",
    title: "VPS InterData: Giải pháp máy chủ ảo tối ưu hiệu suất và chi phí",
  },
  {
    href: "https://baohatinh.vn/thue-vps-tai-interdata-giai-phap-toi-uu-ha-tang-online-cho-doanh-nghiep-post304939.html",
    thumb: "/press/Thumb-baohatinh.jpg",
    partnerLogo: "/press/baohatinh.png",
    title:
      "Thuê VPS tại InterData: Giải pháp tối ưu hạ tầng online cho doanh nghiệp",
  },
  {
    href: "https://vnexpress.net/interdata-dua-giai-phap-viet-ra-thi-truong-quoc-te-4539197.html",
    thumb: "/press/thumb-vnexpress.webp",
    partnerLogo: "/press/vnexpress.png",
    title: "InterData đưa giải pháp Việt ra thị trường quốc tế",
  },
  {
    href: "https://thanhnien.vn/interdata-va-vnpt-hop-tac-chien-luoc-va-khai-thac-ha-tang-datacenter-185240701161300605.htm",
    thumb: "/press/thumb-baothanhnien.webp",
    partnerLogo: "/press/baothanhnien.webp",
    title:
      "InterData và VNPT hợp tác chiến lược và khai thác hạ tầng Datacenter",
  },
  {
    href: "https://cafef.vn/interdata-tang-mien-phi-luu-tru-web-nvme-dung-luong-6gb-toc-do-mang-1gbps-20230223134836995.chn",
    thumb: "/press/thumb-cafef.png",
    partnerLogo: "/press/cafef.png",
    title:
      "InterData tặng miễn phí lưu trữ web NVMe dung lượng 6GB, tốc độ mạng 1Gbps",
  },
  {
    href: "https://vtv.vn/cong-nghe/greencloud-hop-tac-cung-interdata-trien-khai-ha-tang-server-tai-viet-nam-20230411104845847.htm",
    thumb: "/press/thumb-vtv.png",
    partnerLogo: "/press/vtv.webp",
    title:
      "GreenCloud hợp tác cùng InterData triển khai hạ tầng Server tại Việt Nam",
  },
  {
    href: "https://dantri.com.vn/suc-manh-so/interdata-ra-mat-goi-cloud-server-network-port-10gbps-tai-viet-nam-20221123162831826.htm",
    thumb: "/press/thumb-dantri.webp",
    partnerLogo: "/press/dantri.webp",
    title: "InterData ra mắt gói Cloud Server Network Port 10Gbps tại Việt Nam",
  },
  {
    href: "https://www.24h.com.vn/doanh-nghiep/interdata-va-eztech-ky-ket-thoa-thuan-hop-tac-chien-luoc-cung-cap-giai-phap-ha-tang-datacenter-c849a1569291.html",
    thumb: "/press/thumb-24h.jpg",
    partnerLogo: "/press/24h.png",
    title:
      "InterData và EZTech ký kết thỏa thuận hợp tác chiến lược cung cấp giải pháp hạ tầng Datacenter",
  },
  {
    href: "https://vietnamnet.vn/interdata-hop-tac-vnpt-khai-thac-ha-tang-datacenter-va-cac-dich-vu-the-manh-2301215.html",
    thumb: "/press/thumb-vietnamnet.jpg",
    partnerLogo: "/press/Logo_Vietnamnet.png",
    title:
      "InterData hợp tác VNPT khai thác hạ tầng Datacenter và các dịch vụ thế mạnh",
  },
  {
    href: "https://baolamdong.vn/thong-tin-can-biet/202405/le-ky-ket-mou-giua-interdata-va-truong-dai-hoc-yersin-da-lat-b180e1a/",
    thumb: "/press/thumb-lamdong.jpg",
    partnerLogo: "/press/lamdong.png",
    title: "Lễ ký kết MOU giữa InterData và Trường Đại học Yersin Đà Lạt",
  },
  {
    href: "https://vtcnews.vn/interdata-hop-tac-cung-eztech-phat-trien-ha-tang-server-cloud-gpu-ar872150.html",
    thumb: "/press/thumb-vtc.webp",
    partnerLogo: "/press/vtcnews.webp",
    title: "InterData hợp tác cùng EZTech phát triển hạ tầng server cloud GPU",
  },
];

export const faqs = [
  [
    "Nên chọn cấu hình VPS nào cho WordPress, WooCommerce hoặc Docker?",
    "Với website giới thiệu, hãy chọn gói đủ RAM và dung lượng cho mã nguồn, cơ sở dữ liệu và tệp tải lên. Với WooCommerce hoặc nhiều ứng dụng chạy bằng Docker, cần tính thêm CPU và RAM cho các tác vụ chạy cùng lúc, như xử lý đơn hàng, truy vấn cơ sở dữ liệu hoặc chạy tác vụ nền.\n\n" +
      "Nếu đang chuyển từ máy chủ khác, hãy dựa vào mức dùng CPU và RAM vào giờ cao điểm, dung lượng đã sử dụng và tốc độ tăng dữ liệu. Chừa thêm tài nguyên cho thời điểm đông người truy cập và các lần cập nhật.",
  ],
  [
    "Khi nào nên thuê máy chủ riêng thay vì VPS?",
    "Hãy cân nhắc máy chủ riêng khi cần tài nguyên phần cứng dành riêng cho cơ sở dữ liệu lớn, hệ thống ERP hoặc ứng dụng chạy tải cao trong thời gian dài. Với website và ứng dụng nhỏ có mức sử dụng ổn định, VPS thường dễ bắt đầu với ngân sách thấp hơn.\n\n" +
      "Trước khi quyết định, hãy so sánh tổng chi phí theo cùng chu kỳ và kiểm tra các hạng mục bạn cần, như dung lượng lưu trữ, cổng mạng, sao lưu và phạm vi hỗ trợ vận hành.",
  ],
  [
    "Giá trên thẻ là giá mỗi tháng hay tổng tiền phải trả?",
    "Với các gói VPS trên Canh Me, số tiền ghi kèm “/năm”, “/2 năm” hoặc “/3 năm” là tổng giá của chu kỳ đã chọn. Ví dụ, nếu thẻ hiển thị 2.400.000 đồng/2 năm, số tiền cho chu kỳ 24 tháng là 2.400.000 đồng.\n\n" +
      "Với máy chủ riêng, giá chính trên thẻ là mức quy đổi theo tháng. Hãy xem dòng “Thanh toán” bên dưới để biết số tiền của cả chu kỳ, rồi đối chiếu với tổng tiền ở trang đặt hàng.",
  ],
  [
    "Nên đăng ký 1 năm, 2 năm hay 3 năm?",
    "Chu kỳ 1 năm phù hợp khi bạn muốn đánh giá lại cấu hình sau năm đầu hoặc cần giữ ngân sách linh hoạt. Nếu nhu cầu đã ổn định, hãy so sánh thêm giá 2 và 3 năm để xem mức tiết kiệm có phù hợp với khoản tiền cần trả trước hay không.\n\n" +
      "Để so sánh công bằng, hãy chia tổng giá từng chu kỳ cho 12, 24 hoặc 36 tháng. Sau đó kiểm tra giá gia hạn và chi phí nâng cấp nếu dự kiến cần thêm tài nguyên trong thời gian sử dụng.",
  ],
  [
    "Nếu giá trên Canh Me khác giá ở trang đặt hàng thì sao?",
    "Trước khi thanh toán, hãy đối chiếu tên gói, chu kỳ, cấu hình, dịch vụ bổ sung đã chọn và mã ưu đãi nếu có. Kiểm tra tổng tiền trên đơn và xem ưu đãi còn hiệu lực hay đã hết số lượng.\n\n" +
      "Nếu vẫn có chênh lệch, hãy gửi tên gói, chu kỳ, ảnh giá trên Canh Me và mã đơn hàng nếu đã tạo để InterData kiểm tra. Chỉ thanh toán sau khi bạn đã xác nhận được số tiền và quyền lợi áp dụng.",
  ],
  [
    "Có thể dùng ưu đãi cho dịch vụ đang dùng hoặc kết hợp thêm mã giảm giá không?",
    "Hãy xem điều kiện của từng chương trình để biết ưu đãi dành cho đăng ký mới, gia hạn hay cả hai. Nếu muốn áp dụng cho dịch vụ đang dùng, hãy gửi mã dịch vụ và tên chương trình để InterData kiểm tra trước khi tạo đơn mới.\n\n" +
      "Nếu có thêm mã giảm giá, hãy kiểm tra chương trình có cho phép kết hợp hay không. Khi nhập mã ở trang đặt hàng, hãy xác nhận khoản giảm thực tế đã hiển thị trên đơn trước khi thanh toán.",
  ],
  [
    "Giá gia hạn có bằng giá đăng ký ban đầu không?",
    "Giá gia hạn phụ thuộc vào gói và điều kiện ưu đãi. Nếu gói ghi “Gia hạn không đổi giá”, hãy kiểm tra điều kiện đó áp dụng cho cấu hình và chu kỳ nào, đặc biệt khi bạn dự định đổi kỳ thanh toán hoặc nâng cấu hình.\n\n" +
      "Nếu trang đặt hàng chưa nêu rõ, hãy nhờ InterData xác nhận số tiền cho kỳ gia hạn tiếp theo trước khi mua. Khi so sánh hai gói, nên tính cả chi phí kỳ đầu và kỳ gia hạn.",
  ],
  [
    "Sau khi thanh toán, khi nào tôi nhận được thông tin máy chủ?",
    "Với VPS được khởi tạo tự động, InterData gửi thông tin quản trị qua email sau khi hệ thống xác nhận thanh toán thành công. Nếu thuê máy chủ riêng hoặc đặt cấu hình cần kiểm tra trước khi bàn giao, hãy xác nhận thời gian dự kiến khi đặt hàng.\n\n" +
      "Nếu đã thanh toán mà chưa thấy thông tin, hãy kiểm tra trạng thái hóa đơn trong tài khoản và thư mục thư rác. Khi liên hệ hỗ trợ, hãy cung cấp mã hóa đơn hoặc mã đơn hàng để InterData tra cứu.",
  ],
  [
    "Cần chuẩn bị gì nếu muốn chuyển website sang gói mới?",
    "Trước khi mua, hãy kiểm tra phiên bản phần mềm, dung lượng dữ liệu và các dịch vụ đang chạy, như cơ sở dữ liệu, email hoặc tác vụ theo lịch. Nếu cần hỗ trợ chuyển dữ liệu, hãy hỏi trước về phạm vi hỗ trợ, chi phí và thời gian dự kiến.\n\n" +
      "Hãy sao lưu và thử khôi phục trên máy chủ mới trước khi đổi DNS. Với website bán hàng, nên chọn khung giờ ít giao dịch và kiểm tra đơn hàng, thanh toán, email sau khi chuyển. Giữ máy chủ cũ cho đến khi xác nhận hệ thống mới hoạt động ổn định.",
  ],
  [
    "Sau khi mua có thể nâng cấp CPU, RAM hoặc dung lượng ổ đĩa không?",
    "Khả năng nâng cấp tùy dòng dịch vụ và cấu hình đang dùng. Nếu dự kiến tăng lưu lượng hoặc triển khai thêm ứng dụng, hãy hỏi trước giới hạn nâng cấp của gói và chi phí phát sinh trong chu kỳ hiện tại.\n\n" +
      "Với hệ thống đang phục vụ khách hàng, hãy xác nhận có cần khởi động lại hoặc chuyển máy không, thời gian gián đoạn dự kiến và giá ưu đãi có còn áp dụng sau khi nâng cấp hay không.",
  ],
] as const;
