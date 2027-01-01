import Link from "next/link";
import {
  priceTableLines,
  priceTableSpecs,
  vpsLines,
  type VpsPlansByLine,
} from "@/data/thue-vps";
import { links } from "@/data/content";
import {
  cyclesOf,
  findPlan,
  formatPrice,
  planOffer,
  plansAt,
  type VpsPlan,
} from "@/lib/vps-plan-price";
import styles from "./table.module.css";

const columns = priceTableLines.map((key) =>
  vpsLines.find((line) => line.key === key)!,
);

/** Monthly price at the shortest cycle the plan is sold for. */
function priceCell(
  plans: VpsPlan[] | null,
  spec: (typeof priceTableSpecs)[number],
) {
  if (!plans) return "Liên hệ";
  const plan = findPlan(plans, spec);
  if (!plan) return "–";
  if (plan.soldOut) return "Tạm hết";
  const shortest = cyclesOf([plan])[0];
  return shortest
    ? formatPrice(planOffer(plan, shortest.months)!.perMonth)
    : "Liên hệ";
}

export function PriceTable({ plans }: { plans: VpsPlansByLine }) {
  return (
    <div className={styles.block}>
      <h3 id="price-table-title">So giá thuê VPS theo cấu hình</h3>
      <div
        className={styles.scroller}
        tabIndex={0}
        role="region"
        aria-labelledby="price-table-title"
      >
        <table className={styles.prices}>
          <caption className="sr-only">
            Giá thuê VPS mỗi tháng của năm dòng VPS, theo cấu hình
          </caption>
          <thead>
            <tr>
              <th scope="col">Cấu hình</th>
              {columns.map((line) => {
                // Only the HCM price is listed for lines sold in both cities.
                const inHanoi = plansAt(plans[line.key] ?? [], "hn").length > 0;
                return (
                  <th scope="col" key={line.key}>
                    <Link href={line.href.split("?")[0]}>
                      {inHanoi ? `${line.name} (TP.HCM)` : line.name}
                    </Link>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {priceTableSpecs.map((spec) => (
              <tr key={`${spec.cpu}-${spec.ram}`}>
                <th scope="row">
                  {`${spec.cpu} vCPU, ${spec.ram} GB RAM, ${spec.disk} GB NVMe`}
                </th>
                {columns.map((line) => (
                  <td key={line.key}>{priceCell(plans[line.key], spec)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.note}>
        Giá mỗi tháng khi trả từng tháng. VPS Gold trả ít nhất 3 tháng. Trả 12
        tháng trở lên được giảm thêm ở hầu hết các dòng.
      </p>
      <p className={styles.note}>
        Muốn giá thấp hơn? Xem ưu đãi đang mở tại trang{" "}
        <Link href={links.promotion}>Canh Me</Link>
      </p>
    </div>
  );
}
