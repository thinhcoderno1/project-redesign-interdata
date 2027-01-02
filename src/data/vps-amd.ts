import type { BillingCycle } from "./vps-pricing";

export const amdBillingCycles: {
  key: BillingCycle;
  label: string;
  months: number;
}[] = [
  { key: "monthly", label: "1 tháng", months: 1 },
  { key: "quarterly", label: "3 tháng", months: 3 },
  { key: "semiannually", label: "6 tháng", months: 6 },
  { key: "annually", label: "12 tháng", months: 12 },
  { key: "biennially", label: "24 tháng", months: 24 },
  { key: "triennially", label: "36 tháng", months: 36 },
];

/** Cấu hình của một gói, dùng để tìm gói trong dữ liệu giá. */
type AmdSpecs = { cpu: number; ram: number; disk: number };

/** Ba nhóm của bảng giá, chia theo số vCPU lớn nhất của nhóm. */
export const amdGroups = [
  { name: "Website", maxCpu: 2 },
  { name: "Ứng dụng, bán hàng", maxCpu: 6 },
  { name: "Hệ thống lớn", maxCpu: Infinity },
];

/** Gợi ý "Hợp với" của từng gói; gói chưa có gợi ý thì không hiện dòng này. */
export const amdFits: (AmdSpecs & { fit: string })[] = [
  { cpu: 1, ram: 1, disk: 20, fit: "Landing page, blog cá nhân" },
  { cpu: 1, ram: 2, disk: 20, fit: "Một website WordPress" },
  { cpu: 2, ram: 2, disk: 30, fit: "Website công ty, vài site nhỏ" },
  { cpu: 2, ram: 4, disk: 50, fit: "API, Docker, môi trường staging" },
  { cpu: 3, ram: 4, disk: 50, fit: "Web app nhiều người truy cập" },
  { cpu: 4, ram: 6, disk: 60, fit: "n8n, AI Agent, tác vụ nền" },
  { cpu: 4, ram: 8, disk: 80, fit: "Web bán hàng, CRM có database" },
  { cpu: 6, ram: 8, disk: 120, fit: "Media, nhiều website cùng lúc" },
  { cpu: 8, ram: 12, disk: 160, fit: "Kho dữ liệu, máy chủ sao lưu" },
  { cpu: 8, ram: 16, disk: 240, fit: "ERP, database lớn" },
  { cpu: 10, ram: 22, disk: 320, fit: "Hệ thống nhiều dịch vụ" },
  { cpu: 16, ram: 32, disk: 480, fit: "Sàn thương mại, SaaS" },
  { cpu: 22, ram: 48, disk: 960, fit: "Database lớn cần nhiều RAM" },
  { cpu: 32, ram: 64, disk: 960, fit: "Gom cả hệ thống về một máy" },
];

/** Sáu nhu cầu; muốn đổi gói thì sửa cpu/ram/disk cho khớp một gói đang bán. */
export const amdNeeds: (AmdSpecs & {
  title: string;
  text: string;
  image: string;
})[] = [
  {
    title: "Website, landing page",
    text: "WordPress, trang giới thiệu công ty, trang chạy quảng cáo.",
    image: "/images/vps-amd/usecase-website-v4.webp",
    cpu: 2,
    ram: 2,
    disk: 30,
  },
  {
    title: "Bán hàng, CRM, database",
    text: "Cần nhiều RAM để database trả kết quả nhanh lúc đông khách.",
    image: "/images/vps-amd/usecase-database-v4.webp",
    cpu: 4,
    ram: 8,
    disk: 80,
  },
  {
    title: "n8n, AI Agent",
    text: "Workflow và tác vụ nền chạy 24/7, gọi mô hình qua API.",
    image: "/images/vps-amd/usecase-agent-v4.webp",
    cpu: 4,
    ram: 6,
    disk: 60,
  },
  {
    title: "Lập trình, staging",
    text: "API, Docker và môi trường thử. Tự cài runtime bạn muốn.",
    image: "/images/vps-amd/usecase-development-v4.webp",
    cpu: 2,
    ram: 4,
    disk: 50,
  },
  {
    title: "Media, streaming",
    text: "Phát nội dung với 8 TB băng thông và cổng mạng 1 Gbps.",
    image: "/images/vps-amd/usecase-media-v4.webp",
    cpu: 6,
    ram: 8,
    disk: 120,
  },
  {
    title: "Lưu trữ, sao lưu",
    text: "Giữ bản sao dữ liệu và lịch backup của các hệ thống khác.",
    image: "/images/vps-amd/usecase-backup-v4.webp",
    cpu: 8,
    ram: 12,
    disk: 160,
  },
];

/** Chu kỳ hiện ở khung kéo; bảng giá hiện đủ các chu kỳ đang bán. */
export const configuratorMonths = [1, 12, 24, 36];

/** Thông số của CPU vật lý, mức cao nhất tùy mẫu EPYC 7002/7003. */
export const amdCpuFacts = [
  {
    value: "Đến 64 nhân",
    label: "128 luồng xử lý",
    text: "Nhiều nhân trên mỗi CPU, sinh ra để chạy nhiều máy ảo cùng lúc.",
  },
  {
    value: "PCIe 4.0",
    label: "128 làn trên mỗi CPU",
    text: "Đường truyền rộng cho ổ NVMe và card mạng.",
  },
  {
    value: "Đến 256 MB",
    label: "Bộ nhớ đệm L3",
    text: "Dữ liệu hay dùng nằm sẵn trong CPU, truy vấn database đỡ phải chờ.",
  },
  {
    value: "NVMe Gen 4",
    label: "Ổ cứng chạy RAID 10",
    text: "Đọc ghi nhanh, và dữ liệu vẫn còn khi một ổ trong cụm bị hỏng.",
  },
];
const amdDocs = "https://www.amd.com/en/products/processors/server/epyc";
export const amdCpuSources = [
  { name: "EPYC 7002", href: `${amdDocs}/7002-series.html` },
  { name: "EPYC 7003", href: `${amdDocs}/7003-series.html` },
];

export const amdSteps = [
  {
    title: "Chọn gói và thanh toán",
    text: "Chuyển khoản, thẻ, MoMo, VNPAY hoặc PayPal đều được.",
  },
  {
    title: "Nhận IP và mật khẩu qua email",
    text: "Máy tự khởi tạo. Thông tin VPS được gửi về email đăng ký, thường sau 1–3 phút.",
  },
  {
    title: "Chuyển dữ liệu, không mất phí",
    text: "Đang ở nhà cung cấp khác? Kỹ thuật chuyển website và database sang giúp bạn.",
  },
];

/** Các đánh giá còn lại xếp theo đúng thứ tự này. */
export const amdReviewOrder = [
  "Đồng Hồ Hải Triều",
  "SEO Việt",
  "UMIX Việt Nam",
  "WPTANGTOC OLS",
  "BALICO",
  "Digizone Việt Nam",
  "RealDev",
  "Công ty Cổ phần Jobkey",
];
