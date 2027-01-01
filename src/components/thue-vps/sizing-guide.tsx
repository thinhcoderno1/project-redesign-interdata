import Link from "next/link";
import { sizingGuide, vpsLines, type VpsPlansByLine } from "@/data/thue-vps";
import { findPlan, formatPrice } from "@/lib/vps-plan-price";
import styles from "./table.module.css";
import shared from "./shared.module.css";

export function SizingGuide({ plans }: { plans: VpsPlansByLine }) {
  return (
    <section
      className={`${shared.section} ${styles.guide}`}
      aria-labelledby="sizing-title"
    >
      <div className={shared.wrap}>
        <h2 id="sizing-title" className={shared.title}>
          Nên thuê VPS cấu hình nào?
        </h2>
        <p className={styles.text}>
          Chọn theo RAM trước, vì đây là thứ thiếu sớm nhất. Phân vân giữa hai
          gói thì lấy gói nhỏ: nâng CPU, RAM hay ổ cứng sau này không mất dữ
          liệu, còn ổ cứng thì không giảm được.
        </p>
        <div
          className={styles.scroller}
          tabIndex={0}
          role="region"
          aria-label="Bảng gợi ý cấu hình VPS"
        >
          <table className={styles.sizes}>
            <caption className="sr-only">
              Cấu hình VPS nên bắt đầu theo nhu cầu sử dụng
            </caption>
            <thead>
              <tr>
                <th scope="col">Bạn cần chạy</th>
                <th scope="col">Nên bắt đầu với</th>
                <th scope="col">Giá tham khảo</th>
              </tr>
            </thead>
            <tbody>
              {sizingGuide.map(({ use, plan: spec }) => {
                const plan = findPlan(plans[spec.line], spec);
                const price = plan?.totals.monthly;
                const line = vpsLines.find((item) => item.key === spec.line)!;
                return (
                  <tr key={use}>
                    <th scope="row">{use}</th>
                    <td>
                      {`${line.name} ${spec.cpu} vCPU, ${spec.ram} GB RAM`}
                    </td>
                    <td>
                      {plan?.soldOut
                        ? "Tạm hết"
                        : price
                          ? `${formatPrice(price)}/tháng`
                          : "Liên hệ"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className={styles.text} data-prose>
          Mới tìm hiểu? Đọc <Link href="/blog/vps-la-gi/">VPS là gì</Link> và{" "}
          <Link href="/blog/cau-hinh-vps-de-chay-website/">
            cách cấu hình VPS để chạy website
          </Link>
          . Chạy tự động hóa thì xem{" "}
          <Link href="/vps-n8n/">VPS cài sẵn n8n</Link>. Cần tài nguyên lớn hơn,
          xem <Link href="/cloud-server/">Cloud Server</Link> và bài{" "}
          <Link href="/blog/cloud-server-va-vps/">
            so sánh Cloud Server với VPS
          </Link>
          . Đã có máy, làm theo{" "}
          <Link href="/blog/cach-dang-nhap-vps-tren-may-tinh/">
            cách đăng nhập VPS trên máy tính
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
