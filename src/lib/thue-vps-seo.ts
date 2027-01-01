import { formatPrice } from "./vps-plan-price";

/** Title và mô tả của /thue-vps/; bỏ phần giá khi chưa tải được bảng giá. */
export function thueVpsSeo(lowest: number | null) {
  const price = lowest === null ? null : formatPrice(lowest);
  return {
    title: `Thuê VPS Giá Rẻ Việt Nam${price ? ` Từ ${price}/Tháng` : ""}, Ổ Cứng NVMe`,
    description: `Thuê VPS giá rẻ tại Việt Nam${price ? ` từ ${price}/tháng` : ""}: ổ NVMe, toàn quyền root, có máy sau 1–3 phút, hỗ trợ 24/7. So sánh bảng giá 5 dòng VPS và chọn gói phù hợp.`,
  };
}
