import Link from "next/link";
import { links } from "@/data/content";
import { commitments } from "@/data/thue-vps";
import { LowestPrice } from "./lowest-price";
import { NeedPicker } from "./need-picker";
import styles from "./hero.module.css";
import shared from "./shared.module.css";

export function Hero() {
  return (
    <>
      <section className={`${styles.hero} dark`} aria-labelledby="vps-title">
        <div className={styles.overlay}>
          <div className={`${shared.wrap} ${styles.layout}`}>
            <div>
              <nav className={styles.breadcrumb} aria-label="Đường dẫn trang">
                <Link href="/">Trang chủ</Link>
                <span aria-hidden="true"> / </span>
                <span aria-current="page">Thuê VPS</span>
              </nav>
              <h1 id="vps-title">
                Thuê VPS <span className={styles.keep}>Việt Nam</span>{" "}
                <span className={styles.keep}>giá rẻ</span>{" "}
                <LowestPrice
                  before="từ "
                  after="/tháng"
                  className={styles.headlinePrice}
                />
              </h1>
              <p className={styles.lead}>
                Ổ NVMe U.2, toàn quyền root, có máy sau 1–3 phút. Đang dùng
                hosting nơi khác? Kỹ thuật InterData chuyển website và database
                sang miễn phí.
              </p>
              <div className={styles.actions}>
                <a href="#pricing" className={styles.primary}>
                  Xem bảng giá
                </a>
                <a href={links.trial} className={styles.secondary}>
                  Dùng thử 5 ngày miễn phí
                </a>
              </div>
              <p className={styles.note}>
                Trả theo tháng được, không cần cam kết dài hạn.
              </p>
            </div>
            <NeedPicker />
          </div>
        </div>
      </section>
      <div className={`${shared.wrap} ${styles.commitments}`}>
        <ul>
          {commitments.map((item) => (
            <li key={item.label}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
