import { Megaphone } from "lucide-react";
import Link from "next/link";
import { cyberMondayName } from "@/data/promotions";

const announcement = `${cyberMondayName}: -99% VPS / Cloud Server - Tên Miền 0Đ - Nhiều Ưu Đãi Hấp Dẫn`;

export function TopbarPromotion() {
  return (
    <div className="utility-promotion">
      <Link
        href="/blackfriday/"
        className="utility-promotion-viewport"
        aria-label={`Khuyến mãi ${cyberMondayName}`}
        title={announcement}
      >
        <div className="utility-promotion-track">
          <span className="utility-promotion-copy">
            <Megaphone size={16} aria-hidden="true" />
            {announcement}
          </span>
          <span className="utility-promotion-copy" aria-hidden="true">
            <Megaphone size={16} aria-hidden="true" />
            {announcement}
          </span>
        </div>
      </Link>
    </div>
  );
}
