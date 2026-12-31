"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import styles from "./proof.module.css";
import shared from "./shared.module.css";

type Review = {
  name: string;
  company: string;
  quote: string;
  logo: string;
  logoWidth: number;
  logoHeight: number;
};
/** Longer quotes start at five lines with a button to read the rest. */
const longQuote = 260;

export function Reviews({ items }: { items: Review[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [opened, setOpened] = useState<string[]>([]);

  function onScroll() {
    const { scrollLeft, clientWidth, scrollWidth } = track.current!;
    const start = scrollLeft < 8;
    const end = scrollLeft + clientWidth > scrollWidth - 8;
    if (start !== edge.start || end !== edge.end) setEdge({ start, end });
  }
  function move(direction: 1 | -1) {
    const viewport = track.current!;
    const [first, second] = viewport.children;
    const step =
      second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const count = Math.max(1, Math.round(viewport.clientWidth / step));
    viewport.scrollBy({
      left: direction * count * step,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  const toggle = (company: string) =>
    setOpened((list) =>
      list.includes(company)
        ? list.filter((item) => item !== company)
        : [...list, company],
    );

  return (
    <>
      <div className={styles.reviewHeading}>
        <h2 id="reviews-title" className={shared.title}>
          Khách đang dùng <span>nói gì?</span>
        </h2>
        <div className={styles.arrows}>
          <button
            type="button"
            aria-label="Đánh giá trước"
            disabled={edge.start}
            onClick={() => move(-1)}
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Đánh giá tiếp theo"
            disabled={edge.end}
            onClick={() => move(1)}
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div
        ref={track}
        className={styles.track}
        onScroll={onScroll}
        tabIndex={0}
        role="region"
        aria-label="Đánh giá của khách hàng"
      >
        {items.map((item) => {
          const long = item.quote.length > longQuote;
          const open = opened.includes(item.company);
          return (
            <figure key={item.company} className={styles.review}>
              <div>
                <blockquote
                  className={long && !open ? styles.clamped : undefined}
                >
                  “{item.quote}”
                </blockquote>
                {long && (
                  <button
                    type="button"
                    className={styles.textButton}
                    aria-expanded={open}
                    onClick={() => toggle(item.company)}
                  >
                    {open ? "Thu gọn" : "Xem đầy đủ"}
                    <span className="sr-only"> đánh giá của {item.name}</span>
                  </button>
                )}
              </div>
              <figcaption>
                <span className={styles.customerLogo}>
                  <Image
                    src={item.logo}
                    alt=""
                    width={item.logoWidth}
                    height={item.logoHeight}
                    sizes="104px"
                  />
                </span>
                <span>
                  <strong>{item.name}</strong>
                  <span className={styles.company}>{item.company}</span>
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </>
  );
}
