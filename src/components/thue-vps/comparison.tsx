import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { contactDetails } from "@/data/contact";
import {
  comparedLines,
  type ComparedLineKey,
  type VpsPlansByLine,
} from "@/data/thue-vps";
import content from "@/data/vps-content.json";
import { cyclesOf, plansAt, type VpsPlan } from "@/lib/vps-plan-price";
import styles from "./comparison.module.css";
import shared from "./shared.module.css";

function shortestCycle(plans: VpsPlan[] | null) {
  if (!plans) return "Xem bảng giá";
  const hcm = cyclesOf(plansAt(plans, "hcm"))[0]?.months;
  const hanoi = cyclesOf(plansAt(plans, "hn"))[0]?.months;
  return hanoi && hanoi !== hcm
    ? `${hcm} tháng (Hà Nội: ${hanoi} tháng)`
    : `${hcm} tháng`;
}

const sourceRow = (criteria: string) =>
  content.comparison.rows.find((row) => row.criteria === criteria)!;

/** Rows of the comparison, also used by /vps-amd/. */
export function comparisonRows(plans: VpsPlansByLine) {
  const cpu = sourceRow("CPU");
  const port = sourceRow("Tốc độ truyền tải");
  const traffic = sourceRow("Băng thông hàng tháng");
  const viettelPort = plans["platinum-viettel"]?.[0].port;
  const suits = Object.fromEntries(
    comparedLines.map((line) => [line.key, line.suits]),
  );
  const rows: {
    name: string;
    strong?: boolean;
    value: (key: ComparedLineKey) => string;
  }[] = [
    { name: "Hợp với", value: (key) => suits[key] },
    { name: "CPU", strong: true, value: (key) => cpu[key] },
    {
      name: "Cổng mạng",
      strong: true,
      value: (key) => {
        const speed = port[key].replace(" Network Port", "");
        return key === "platinum" && viettelPort && viettelPort !== speed
          ? `${speed} (Viettel: ${viettelPort})`
          : speed;
      },
    },
    {
      name: "Băng thông",
      value: (key) => traffic[key].replace(" tùy gói", "/tháng"),
    },
    { name: "Trả ít nhất", value: (key) => shortestCycle(plans[key]) },
  ];
  return rows;
}

export function Comparison({ plans }: { plans: VpsPlansByLine }) {
  const rows = comparisonRows(plans);
  return (
    <section className={shared.section} aria-labelledby="vps-comparison-title">
      <div className={shared.wrap}>
        <div className={styles.heading}>
          <h2 id="vps-comparison-title" className={shared.title}>
            Bốn dòng VPS <span>khác nhau chỗ nào?</span>
          </h2>
          <a
            href={contactDetails.zalo}
            target="_blank"
            rel="noopener noreferrer"
            className={shared.textLink}
          >
            Vẫn phân vân? Hỏi kỹ thuật viên
          </a>
        </div>
        <p className={styles.hint}>Vuốt ngang bảng để xem đủ bốn dòng.</p>
        <div
          className={styles.scroller}
          tabIndex={0}
          role="region"
          aria-label="Bảng so sánh bốn dòng VPS"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Tiêu chí</th>
                {comparedLines.map((line) => (
                  <th scope="col" key={line.key}>
                    <Image
                      src={line.image}
                      alt=""
                      width={900}
                      height={600}
                      sizes="120px"
                    />
                    <Link href={line.href}>
                      {line.name}
                      <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  {comparedLines.map(({ key }) => (
                    <td
                      key={key}
                      className={row.strong ? styles.strong : undefined}
                    >
                      {row.value(key)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
