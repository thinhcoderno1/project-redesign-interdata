"use client";

import { useEffect, useId, useState } from "react";
import { useCanhMeSaleOffers } from "./flash-sale-release";
import styles from "./section-nav.module.css";
import { VisibleDecoration } from "./visible-decoration";

const tickerMessages = [
  "Canh Me InterData",
  "Ưu Đãi VPS & Cloud Server",
  "Deal Đậm Giảm Sâu",
  "Ưu Đãi Ngập Tràn",
  "Nâng Cấp Hạ Tầng",
];

const flashSaleLabels = {
  upcoming: "Sắp diễn ra",
  live: "Đang diễn ra",
};

export function CanhMeSectionNav({
  sectionLinks,
}: {
  sectionLinks: { id: string; label: string }[];
}) {
  const [activeSection, setActiveSection] = useState(sectionLinks[0]?.id);
  const { status } = useCanhMeSaleOffers();
  const flashSaleStatus = status === "ended" ? null : status;
  const flashSaleStatusId = useId();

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
      <VisibleDecoration className={styles.ticker}>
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
      </VisibleDecoration>
      {sectionLinks.length > 0 && (
        <nav className={styles.nav} aria-label="Chương trình ưu đãi Canh Me">
          <div className={`container ${styles.links}`}>
            {sectionLinks.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                className={
                  id === "flash-sale" ? styles.flashSaleLink : undefined
                }
                aria-describedby={
                  id === "flash-sale" && flashSaleStatus
                    ? flashSaleStatusId
                    : undefined
                }
                aria-current={activeSection === id ? "location" : undefined}
                onClick={() => setActiveSection(id)}
              >
                {label}
                {id === "flash-sale" && (
                  <span
                    id={flashSaleStatusId}
                    role="status"
                    className={styles.flashSaleStatus}
                    data-live={flashSaleStatus === "live" ? "true" : undefined}
                  >
                    {flashSaleStatus && flashSaleLabels[flashSaleStatus]}
                  </span>
                )}
              </a>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
