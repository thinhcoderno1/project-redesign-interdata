import { links } from "@/data/content";

/**
 * Cấu hình banner ưu đãi ở trang chủ (#uu-dai).
 *
 * Giá bán, link đặt hàng và tình trạng còn hàng lấy từ API, giá niêm yết lấy từ
 * ORIGINAL_PRICE_BY_PID của trang /canhme/ (xem src/lib/home-promotion-pricing.ts).
 * Ở đây chỉ có cấu hình máy. Chạy `npm run test:promotions:live` để đối chiếu
 * cấu hình này với API thật.
 */
export type HomePromotionPlan = {
  pid: number;
  name: string;
  /** GB */
  ram: number;
  vcore: number;
  /** GB */
  nvme: number;
};

/** Xếp theo RAM tăng dần: gói đầu tiên còn hàng là gói được chọn sẵn. */
export const homePromotionPlans: HomePromotionPlan[] = [
  { pid: 600, name: "Platinum Base", ram: 2, vcore: 2, nvme: 30 },
  { pid: 601, name: "Platinum Pro", ram: 8, vcore: 4, nvme: 80 },
  { pid: 602, name: "Platinum Ultra", ram: 16, vcore: 8, nvme: 160 },
  { pid: 603, name: "Platinum Turbo", ram: 32, vcore: 16, nvme: 200 },
];

/** Mức giảm và giá thuê ở đây phải khớp với trang /canhme/. */
export const homePromotionOffers = [
  {
    name: "Mua 2 VPS tặng 1",
    detail: "Giảm thêm 35% định kỳ",
    href: `${links.promotion}#mua-2-tang-1`,
  },
  {
    name: "Dedicated Server 2.990.000đ/tháng",
    detail: "Thuê từ 2 năm",
    href: `${links.promotion}#canhme-deal-96`,
  },
];
