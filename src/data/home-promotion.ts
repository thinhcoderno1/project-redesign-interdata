import { yearEndOfferEndsAt } from "@/components/canh-me/data";
import { links } from "@/data/content";

/**
 * Cấu hình banner ưu đãi ở trang chủ (#uu-dai).
 *
 * Khi đổi chương trình, sửa cùng lúc các nơi sau của trang /canhme/:
 * - src/components/canh-me/data.ts → yearEndOfferEndsAt. Hạn được import trực
 *   tiếp nên banner tự đổi theo.
 * - src/components/canh-me/year-end-offer.tsx → signupOffers. Mã và phần trăm
 *   chưa được export nên phải sửa cả ở đó lẫn ở `codes` bên dưới.
 * - src/components/canh-me/canh-me-page.tsx → bundleDiscount. Mức giảm của
 *   "Mua 2 tặng 1" trong `homePromotionOffers`.
 */
export type HomePromotionCode = {
  code: string;
  percent: number;
  /** Đứng sau phần trăm trên thanh chuyển: "50% kỳ đầu". */
  term: string;
  hint: string;
};

export type HomePromotionOffer = {
  name: string;
  percent: number;
  detail: string;
  price: string;
  oldPrice?: string;
  href: string;
  /** Không bắt buộc. ISO 8601 kèm múi giờ, ví dụ "2027-01-01T00:00:00+07:00". */
  endsAt?: string;
};

export const homePromotionCampaign: {
  endsAt: number;
  plansHref: string;
  codes: HomePromotionCode[];
} = {
  endsAt: yearEndOfferEndsAt,
  plansHref: links.vps,
  codes: [
    {
      code: "THANKS26-DEAL50",
      percent: 50,
      term: "kỳ đầu",
      hint: "Rẻ hơn nếu dùng một kỳ",
    },
    {
      code: "THANKS26-DEAL40",
      percent: 40,
      term: "định kỳ",
      hint: "Rẻ hơn nếu bạn gia hạn",
    },
  ],
};

export const homePromotionOffers: HomePromotionOffer[] = [
  {
    name: "Mua 2 tặng 1",
    percent: 35,
    detail: "Đăng ký 2 VPS, chu kỳ từ 1 năm",
    price: "Tặng 1 VPS",
    href: links.promotion,
  },
  {
    name: "VPS Platinum",
    percent: 65,
    detail: "2 vCore, 2 GB RAM, 30 GB NVMe",
    price: "999.000đ/năm",
    oldPrice: "2.853.600đ",
    href: links.promotion,
  },
  {
    name: "Dedicated Server",
    percent: 60,
    detail: "2 CPU Xeon, 32 GB RAM, từ 2 năm",
    price: "2.990.000đ/tháng",
    oldPrice: "7.475.000đ",
    href: links.promotion,
  },
];

/** Trên 50% ghi "Tiết kiệm", từ 50% trở xuống ghi "Giảm". */
export function discountLabel(percent: number) {
  return `${percent > 50 ? "Tiết kiệm" : "Giảm"} ${percent}%`;
}
