import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import styles from "./promotion-group-links.module.css";

const groups = {
  Zalo: {
    href: "https://zalo.me/g/ingoza480",
    src: "/images/black-friday/promotion-zalo-qr.jpg",
    width: 1260,
    height: 1920,
    crop: styles.zalo,
  },
  Telegram: {
    href: "https://t.me/interdatavn",
    src: "/images/black-friday/promotion-telegram-qr.jpg",
    width: 1170,
    height: 2532,
    crop: styles.telegram,
  },
};

export function PromotionGroupLink({
  group,
  label,
}: {
  group: keyof typeof groups;
  label?: string;
}) {
  const { href, src, width, height, crop } = groups[group];

  return (
    <a
      className={styles.group}
      href={href}
      aria-label={label ?? `Nhóm ${group}`}
    >
      <div className={`${styles.code} ${crop}`}>
        <Image src={src} width={width} height={height} alt="" unoptimized />
      </div>
      <span className={styles.label}>
        {label ?? group} <ArrowUpRight size={15} aria-hidden="true" />
      </span>
    </a>
  );
}

export function PromotionGroupLinks() {
  return (
    <div className={styles.groups}>
      <PromotionGroupLink group="Zalo" />
      <PromotionGroupLink group="Telegram" />
    </div>
  );
}
