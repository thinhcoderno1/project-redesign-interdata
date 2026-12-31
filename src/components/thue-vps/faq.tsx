import { contactDetails } from "@/data/contact";
import { featuredFaqCount, vpsFaqs } from "@/data/thue-vps-faq";
import styles from "./faq.module.css";
import shared from "./shared.module.css";

function FaqItem({
  item,
  open,
}: {
  item: (typeof vpsFaqs)[number];
  open?: boolean;
}) {
  return (
    <details className={styles.item} open={open}>
      <summary>
        <h3>{item.question}</h3>
        <span className={styles.plus} aria-hidden="true">
          +
        </span>
      </summary>
      <div
        className={styles.answer}
        dangerouslySetInnerHTML={{ __html: item.answer }}
      />
    </details>
  );
}

export function Faq() {
  return (
    <section
      id="cau-hoi"
      className={shared.section}
      aria-labelledby="faq-title"
    >
      <div className={`${shared.wrap} ${styles.layout}`}>
        <div>
          <h2 id="faq-title" className={shared.title}>
            Hỏi trước khi thuê
          </h2>
          <div className={styles.list}>
            {vpsFaqs.slice(0, featuredFaqCount).map((item, index) => (
              <FaqItem key={item.question} item={item} open={index === 0} />
            ))}
          </div>
          <details className={styles.all}>
            <summary>
              <span className={styles.showAll}>
                Xem tất cả {vpsFaqs.length} câu hỏi
              </span>
              <span className={styles.showLess}>Thu gọn</span>
            </summary>
            {vpsFaqs.slice(featuredFaqCount).map((item) => (
              <FaqItem key={item.question} item={item} />
            ))}
          </details>
        </div>
        <aside className={styles.help} aria-labelledby="help-title">
          <h3 id="help-title">Chưa chắc nên chọn gói nào?</h3>
          <p>
            Nói cho kỹ thuật viên biết bạn chạy gì và có khoảng bao nhiêu lượt
            truy cập, họ sẽ gợi ý cấu hình.
          </p>
          <a
            href={contactDetails.zalo}
            target="_blank"
            rel="noopener noreferrer"
            className={shared.primaryButton}
          >
            Chat Zalo với kỹ thuật
          </a>
          <a href={contactDetails.hotlineHref} className={shared.outlineButton}>
            Gọi {contactDetails.hotline}
          </a>
        </aside>
      </div>
    </section>
  );
}
