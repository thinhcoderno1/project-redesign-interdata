import Image from "next/image";
import { migrationSteps, preinstalled } from "@/data/thue-vps";
import styles from "./migration.module.css";
import shared from "./shared.module.css";

export function Migration() {
  return (
    <section
      className={`${shared.section} ${styles.section} dark`}
      aria-labelledby="migration-title"
    >
      <div className={shared.wrap}>
        <h2 id="migration-title" className={shared.title}>
          Đang ở nhà cung cấp khác? <span>Chuyển sang không mất phí</span>
        </h2>
        <ol className={styles.steps}>
          {migrationSteps.map((step, index) => (
            <li key={step.title}>
              <span className={styles.step}>Bước {index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className={styles.preinstalled}>
          <h3>Cài sẵn khi tạo máy, chỉ cần một cú bấm</h3>
          <ul>
            {preinstalled.map((item) => (
              <li key={item.name}>
                <span className={styles.logo}>
                  <Image
                    src={item.logo}
                    alt=""
                    width={84}
                    height={84}
                    sizes="42px"
                  />
                </span>
                {item.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
