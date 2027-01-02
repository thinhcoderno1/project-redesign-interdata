import Link from "next/link";
import { comparisonRows } from "@/components/thue-vps/comparison";
import { comparedLines, type VpsPlansByLine } from "@/data/thue-vps";
import { formatPrice, lowestPrice } from "@/lib/vps-plan-price";
import base from "@/components/thue-vps/comparison.module.css";
import shared from "@/components/thue-vps/shared.module.css";
import styles from "./amd-comparison.module.css";

const order = ["amd", "linux", "platinum", "gold"] as const;
const lines = order.map((key) =>
  comparedLines.find((line) => line.key === key)!,
);

export function AmdComparison({ plans }: { plans: VpsPlansByLine }) {
  const rows = comparisonRows(plans);
  return (
    <section
      className={`${shared.section} ${styles.section}`}
      aria-labelledby="amd-comparison-title"
    >
      <div className={shared.wrap}>
        <h2 id="amd-comparison-title" className={shared.title}>
          Khi nào nên chọn <span className={styles.keep}>VPS AMD?</span>
        </h2>
        <p className={base.hint}>Vuốt ngang bảng để xem đủ bốn dòng.</p>
        <div
          className={`${base.scroller} ${styles.scroller}`}
          tabIndex={0}
          role="region"
          aria-label="Bảng so sánh VPS AMD với ba dòng VPS khác"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Tiêu chí</th>
                {lines.map(({ key, name, href }) => {
                  const lowest = plans[key] && lowestPrice(plans[key]);
                  return (
                    <th
                      scope="col"
                      key={key}
                      className={key === "amd" ? styles.current : undefined}
                    >
                      {key === "amd" ? (
                        <strong>{name}</strong>
                      ) : (
                        <Link href={href}>{name}</Link>
                      )}
                      <span>
                        {lowest
                          ? `Từ ${formatPrice(lowest)}/tháng`
                          : "Xem bảng giá"}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  {lines.map(({ key }) => (
                    <td
                      key={key}
                      className={key === "amd" ? styles.current : undefined}
                    >
                      {key === "amd" && row.name === "Hợp với"
                        ? "Website, app, bán hàng, database cần CPU khỏe"
                        : row.value(key)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.note}>
          Chỉ có một website nhỏ và ít phải chỉnh cấu hình? Shared Hosting có
          thể đã đủ dùng. VPS hợp hơn khi bạn cần tài nguyên riêng và quyền
          root.
        </p>
      </div>
    </section>
  );
}
