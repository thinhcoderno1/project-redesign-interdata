"use client";

import { useEffect, useState } from "react";
import styles from "./section-nav.module.css";

const tickerMessages = [
  "Canh Me InterData",
  "Ưu Đãi VPS & Cloud Server",
  "Deal Đậm Giảm Sâu",
  "Ưu Đãi Ngập Tràn",
  "Nâng Cấp Hạ Tầng",
];

export function CanhMeSectionNav({
  sectionLinks,
}: {
  sectionLinks: { id: string; label: string }[];
}) {
  const [activeSection, setActiveSection] = useState(sectionLinks[0]?.id);

  useEffect(() => {
    if (!sectionLinks.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -40% 0px", threshold: [0, 0.2, 0.5] },
    );

    sectionLinks.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, [sectionLinks]);

  return (
    <>
      <div className={styles.ticker} aria-hidden="true">
        <div className={styles.tickerTrack}>
          {[0, 1].map((copy) => (
            <div className={styles.tickerGroup} key={copy}>
              {tickerMessages.map((message) => (
                <span key={message}>
                  <b>{message}</b>
                  <i>/</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      {sectionLinks.length > 0 && (
        <nav className={styles.nav} aria-label="Chương trình ưu đãi Canh Me">
          <div className={`container ${styles.links}`}>
            {sectionLinks.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={activeSection === id ? "location" : undefined}
                onClick={() => setActiveSection(id)}
              >
                {label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
