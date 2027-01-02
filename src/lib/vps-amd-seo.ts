import { formatPrice, lowestPrice, type VpsPlan } from "./vps-plan-price";

/** Title và mô tả của /vps-amd/; bỏ phần giá khi chưa tải được bảng giá. */
export function amdSeo(plans: VpsPlan[] | null) {
  const lowest = plans && lowestPrice(plans);
  const price = lowest ? formatPrice(lowest) : null;
  return {
    title: `VPS AMD EPYC${price ? ` Từ ${price}/Tháng` : ""}, Ổ NVMe Gen 4`,
    description: `Thuê VPS AMD EPYC Gen 2/3${price ? ` từ ${price}/tháng` : ""}: ổ NVMe Gen 4, cổng mạng 1 Gbps, toàn quyền root, có máy sau 1–3 phút. Xem giá${plans ? ` ${plans.length} gói` : ""} và dùng thử 5 ngày.`,
  };
}
