import { ArrowRight, CircleHelp } from "lucide-react";
import { EyebrowBadge } from "./eyebrow-badge";
import styles from "./black-friday.module.css";

type FaqItem = {
  question: string;
  answer: string;
  action?: { href: string; label: string };
};

export function FaqSection({
  id,
  headingId,
  title = "Câu hỏi thường gặp",
  description,
  items,
  className,
}: {
  id: string;
  headingId: string;
  title?: string;
  description: string;
  items: readonly FaqItem[];
  className?: string;
}) {
  const middle = Math.ceil(items.length / 2);
  const columns = [items.slice(0, middle), items.slice(middle)];

  return (
    <section
      id={id}
      className={
        className ? `${styles.faqSection} ${className}` : styles.faqSection
      }
      aria-labelledby={headingId}
    >
      <div className="container">
        <div className={styles.faqPanel}>
          <div className={`${styles.sectionHeading} ${styles.faqHeading}`}>
            <EyebrowBadge icon={CircleHelp} className={styles.sectionEyebrow}>
              HỖ TRỢ KHÁCH HÀNG
            </EyebrowBadge>
            <h2 id={headingId}>
              {title}
              <span className={styles.faqTitleDot}>.</span>
            </h2>
            <p>{description}</p>
          </div>
          <div className={styles.faqList}>
            {columns.map((column, index) => (
              <div className={styles.faqColumn} key={index}>
                {column.map(({ question, answer, action }) => (
                  <details className={styles.faqItem} key={question}>
                    <summary>
                      <h3>{question}</h3>
                      <span className={styles.faqToggle} aria-hidden="true" />
                    </summary>
                    <div className={styles.faqAnswer}>
                      {answer.split("\n\n").map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                      {action && (
                        <a href={action.href}>
                          {action.label}
                          <ArrowRight size={16} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
