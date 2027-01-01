import Image from "next/image";
import { press } from "@/data/content";
import { visibleTestimonials } from "@/data/testimonials";
import { featuredPress, reviewOrder } from "@/data/thue-vps";
import { Partners } from "./partners";
import { PressList } from "./press-list";
import { Reviews } from "./reviews";
import styles from "./proof.module.css";
import shared from "./shared.module.css";

// Đánh giá chưa có trong order vẫn hiện, xếp ở cuối.
const rank = (order: string[], company: string) =>
  order.includes(company) ? order.indexOf(company) : order.length;
const reviews = visibleTestimonials.map(
  ({ name, company, quote, logo, logoWidth, logoHeight }) => ({
    name,
    company,
    quote,
    logo,
    logoWidth,
    logoHeight,
  }),
);

const papers = Object.keys(featuredPress);
const featured = papers.flatMap((name) =>
  press.filter((item) => item.publication === name),
);
const rest = press.filter((item) => !papers.includes(item.publication));

export function Proof({
  order = reviewOrder,
  partners = true,
}: {
  /** Company names in the order their reviews appear. */
  order?: string[];
  partners?: boolean;
}) {
  const items = [...reviews].sort(
    (a, b) => rank(order, a.company) - rank(order, b.company),
  );
  return (
    <section
      className={`${shared.section} ${styles.section}`}
      aria-labelledby="reviews-title"
    >
      <div className={shared.wrap}>
        <Reviews items={items} />
        <PressList
          total={press.length}
          featured={
            <ul className={styles.press}>
              {featured.map((item) => (
                <li key={item.href}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    <span className={styles.pressLogo}>
                      <Image
                        src={item.logo}
                        alt={item.publication}
                        width={item.logoWidth}
                        height={item.logoHeight}
                        sizes="180px"
                        style={{ height: featuredPress[item.publication] }}
                      />
                    </span>
                    <span className={styles.pressTitle}>{item.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          }
          rest={
            <ul className={styles.pressMore}>
              {rest.map((item) => (
                <li key={item.href}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    <strong>{item.publication}</strong>
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          }
        />
        {partners && <Partners />}
      </div>
    </section>
  );
}
