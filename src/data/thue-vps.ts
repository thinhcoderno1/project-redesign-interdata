import type { VpsPlan } from "@/lib/vps-plan-price";

// Nội dung và cấu hình riêng của trang /thue-vps/. Không ghi giá ở đây:
// giá luôn lấy từ packages.php theo gid.

/** Bốn dòng của bảng so sánh; "platinum" là cụm FPT trong bảng giá. */
export type ComparedLineKey = "amd" | "platinum" | "gold" | "linux";
export type VpsLineKey = ComparedLineKey | "platinum-viettel";
export type VpsPlansByLine = Record<VpsLineKey, VpsPlan[] | null>;

export const vpsLines: {
  key: VpsLineKey;
  gid: number;
  name: string;
  fit: string;
  suits: string;
  href: string;
  image: string;
}[] = [
  {
    key: "amd",
    gid: 67,
    name: "VPS AMD",
    fit: "Website, app, database",
    suits: "Website, ứng dụng, cơ sở dữ liệu",
    href: "/vps-amd/",
    image: "/images/services-3d/vps-amd.webp",
  },
  {
    key: "platinum",
    gid: 29,
    name: "VPS Platinum FPT",
    fit: "Doanh nghiệp, hạ tầng FPT",
    suits: "Website và hệ thống doanh nghiệp",
    href: "/vps-platinum/",
    image: "/images/services-3d/vps-platinum.webp",
  },
  {
    key: "platinum-viettel",
    gid: 101,
    name: "VPS Platinum Viettel",
    fit: "Doanh nghiệp, hạ tầng Viettel",
    suits: "Website và hệ thống doanh nghiệp",
    href: "/vps-platinum/?gid=101",
    image: "/images/services-3d/vps-platinum.webp",
  },
  {
    key: "gold",
    gid: 20,
    name: "VPS Gold",
    fit: "Cần đường truyền lớn",
    suits: "Ứng dụng cần đường truyền lớn",
    href: "/vps-gold/",
    image: "/images/services-3d/vps-gold.webp",
  },
  {
    key: "linux",
    gid: 3,
    name: "VPS Linux",
    fit: "Bắt đầu nhẹ chi phí",
    suits: "API, dịch vụ nền, người mới bắt đầu",
    href: "/vps-linux/",
    image: "/images/services-3d/vps-linux.webp",
  },
];

/** Hai cụm Platinum chung một cột trong bảng so sánh. */
export const comparedLines = vpsLines.flatMap((line) =>
  line.key === "platinum-viettel"
    ? []
    : [
        {
          ...line,
          key: line.key,
          name: line.key === "platinum" ? "VPS Platinum" : line.name,
        },
      ],
);

/**
 * Gói gợi ý ở hero. Muốn đổi gói thì sửa line/cpu/ram/disk cho khớp một gói
 * TP.HCM đang bán theo tháng.
 */
export const vpsNeeds: {
  label: string;
  line: VpsLineKey;
  cpu: number;
  ram: number;
  disk: number;
  image: string;
}[] = [
  {
    label: "Website, WordPress",
    line: "linux",
    cpu: 2,
    ram: 2,
    disk: 30,
    image: "/images/services-3d/vps-linux.webp",
  },
  {
    label: "Bán hàng, database",
    line: "amd",
    cpu: 2,
    ram: 4,
    disk: 50,
    image: "/images/services-3d/vps-amd.webp",
  },
  {
    label: "n8n, bot, Docker",
    line: "linux",
    cpu: 2,
    ram: 4,
    disk: 50,
    image: "/images/services-3d/vps-n8n.webp",
  },
  {
    label: "CRM, ERP nội bộ",
    line: "platinum",
    cpu: 4,
    ram: 8,
    disk: 80,
    image: "/images/services-3d/vps-platinum.webp",
  },
];

/** Gói nhỏ nhất, dùng trong bảng gợi ý cấu hình và câu hỏi về giá. */
export const starterPlan = {
  line: "linux",
  cpu: 1,
  ram: 1,
  disk: 20,
} satisfies { line: VpsLineKey; cpu: number; ram: number; disk: number };

/** Bảng "Nên thuê VPS cấu hình nào?"; gói lấy từ bộ chọn ở hero (vpsNeeds). */
export const sizingGuide = [
  {
    use: "Học Linux, bot nhỏ, trang giới thiệu ít người xem",
    plan: starterPlan,
  },
  { use: "Một website WordPress, blog, landing page", plan: vpsNeeds[0] },
  { use: "n8n, Docker, nhiều bot chạy cùng lúc", plan: vpsNeeds[2] },
  { use: "Website bán hàng, database lớn dần", plan: vpsNeeds[1] },
  { use: "CRM, ERP nội bộ của doanh nghiệp", plan: vpsNeeds[3] },
];

/** Cột và hàng của bảng so giá trong mục bảng giá. */
export const priceTableLines: VpsLineKey[] = [
  "linux",
  "amd",
  "platinum",
  "platinum-viettel",
  "gold",
];
export const priceTableSpecs = [
  { cpu: 1, ram: 1, disk: 20 },
  { cpu: 1, ram: 2, disk: 20 },
  { cpu: 2, ram: 2, disk: 30 },
  { cpu: 2, ram: 4, disk: 50 },
];

export const defaultLine: VpsLineKey = "amd";
export const defaultMonths = 12;
/** Vị trí của "Gói phổ biến" trong danh sách gói của mỗi dòng. */
export const popularPlanIndex = 2;

export const commitments = [
  { value: "99,9%", label: "SLA uptime" },
  { value: "1–3 phút", label: "Có máy sau thanh toán" },
  { value: "24/7", label: "Kỹ thuật trực cả lễ, Tết" },
  { value: "50.000+", label: "Khách hàng đã dùng" },
];

export const includedFeatures = [
  "Toàn quyền root",
  "1 địa chỉ IPv4 riêng",
  "Sao lưu hằng tuần, giữ 2 bản",
  "Chuyển website, database về",
  "Firewall cơ bản 10 Gbps",
  "Tự cài lại hệ điều hành",
];

export const otherVpsServices = [
  { name: "VPS n8n", href: "/vps-n8n/" },
  { name: "VPS Vibe Coding", href: "/vps-vibe-coding/" },
];

export const migrationSteps = [
  {
    title: "Chọn gói và thanh toán",
    text: "Chuyển khoản, thẻ, MoMo, VNPAY hoặc PayPal đều được.",
  },
  {
    title: "Nhận IP và mật khẩu qua email",
    text: "Máy tự khởi tạo, thường sau 1–3 phút là đăng nhập được.",
  },
  {
    title: "Kỹ thuật chuyển dữ liệu giúp bạn",
    text: "Gửi yêu cầu, đội kỹ thuật chuyển website và database từ nơi cũ sang.",
  },
];

const brands = "/images/vps/brands";
export const preinstalled = [
  { name: "Ubuntu", logo: `${brands}/operating-systems/ubuntu-icon.webp` },
  { name: "Debian", logo: `${brands}/operating-systems/debian.svg` },
  { name: "AlmaLinux", logo: `${brands}/operating-systems/almalinux.svg` },
  { name: "Fedora", logo: `${brands}/operating-systems/fedora.svg` },
  { name: "n8n", logo: `${brands}/one-click/n8n.png` },
  { name: "OpenClaw", logo: `${brands}/one-click/openclaw-icon.png` },
  { name: "EzyPlatform", logo: `${brands}/one-click/ezyplatform.png` },
  { name: "WPTangToc", logo: `${brands}/one-click/wptangtoc.png` },
];

/** Thứ tự đánh giá trên trang này; nội dung lấy từ testimonials.ts. */
export const reviewOrder = [
  "UMIX Việt Nam",
  "Đồng Hồ Hải Triều",
  "Digizone Việt Nam",
  "WPTANGTOC OLS",
  "SEO Việt",
  "RealDev",
  "BALICO",
  "Công ty Cổ phần Jobkey",
];

/** 6 báo hiện sẵn kèm chiều cao logo; các bài còn lại nằm trong phần mở rộng. */
export const featuredPress: Record<string, number> = {
  VnExpress: 26,
  VTV: 36,
  "Thanh Niên": 32,
  "Dân trí": 30,
  "VTC News": 40,
  CafeF: 28,
};

/**
 * Logo đối tác: `size` là kích thước file gốc, `crop` là vùng có hình
 * [trái, trên, rộng, cao] tính theo tỷ lệ, để bỏ viền trống trong file.
 * `text` dành cho logo có chữ trắng: chỉ lấy biểu tượng, tên ghi bên cạnh.
 */
export const partnerLogos: {
  name: string;
  asset: string;
  height: number;
  size: [number, number];
  crop?: [number, number, number, number];
  text?: string;
}[] = [
  {
    name: "AMD",
    asset: "amd.svg",
    height: 26,
    size: [48, 48],
    crop: [0, 0.38, 1, 0.24],
  },
  { name: "Intel", asset: "intel.png", height: 46, size: [2500, 2500] },
  {
    name: "Samsung",
    asset: "samsung.svg",
    height: 19,
    size: [48, 48],
    crop: [0, 0.42, 1, 0.16],
  },
  { name: "Dell", asset: "dell.svg", height: 46, size: [48, 48] },
  {
    name: "Lenovo",
    asset: "lenovo.svg",
    height: 32,
    size: [48, 48],
    crop: [0, 0.333, 1, 0.335],
  },
  { name: "HPE", asset: "hpe.svg", height: 30, size: [1260, 360] },
  { name: "Supermicro", asset: "supermicro.svg", height: 41, size: [463, 246] },
  {
    name: "Proxmox",
    asset: "proxmox.png",
    height: 44,
    size: [450, 225],
    crop: [0.249, 0.05, 0.5, 0.793],
  },
  {
    name: "VMware",
    asset: "vmware.png",
    height: 21,
    size: [450, 225],
    crop: [0.058, 0.36, 0.884, 0.279],
  },
  { name: "Kubernetes", asset: "kubernetes.svg", height: 32, size: [894, 232] },
  {
    name: "Linux",
    asset: "linux.png",
    height: 38,
    size: [450, 225],
    crop: [0.158, 0.272, 0.684, 0.604],
  },
  { name: "Microsoft", asset: "microsoft.svg", height: 25, size: [675, 144] },
  {
    name: "Viettel IDC",
    asset: "viettel-idc.png",
    height: 36,
    size: [2048, 755],
  },
  {
    name: "FPT Fornix",
    asset: "fpt-fornix.svg",
    height: 28,
    size: [118, 54],
    crop: [0.119, 0, 0.402, 0.556],
    text: "Fornix",
  },
  {
    name: "VNPT",
    asset: "vnpt.png",
    height: 31,
    size: [165, 99],
    crop: [0.076, 0.298, 0.848, 0.404],
  },
  {
    name: "GreenCloud",
    asset: "greencloud.png",
    height: 24,
    size: [906, 96],
    crop: [0, 0, 0.25, 1],
    text: "GreenCloud",
  },
  { name: "AWS", asset: "aws.svg", height: 46, size: [608, 364] },
  {
    name: "EzyPlatform",
    asset: "ezyplatform.png",
    height: 28,
    size: [300, 100],
    crop: [0.05, 0.165, 0.903, 0.67],
  },
  { name: "Helm", asset: "helm.svg", height: 46, size: [1000, 1000] },
  { name: "containerd", asset: "containerd.svg", height: 32, size: [374, 100] },
];
