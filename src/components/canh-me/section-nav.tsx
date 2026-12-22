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
  sectionLinks: {
    id: string;
    targetId?: string;
    label: string;
    badge?: { label: string; tone: "featured" | "new" };
  }[];
}) {
  const [activeSection, setActiveSection] = useState(
    sectionLinks[0]?.targetId ?? sectionLinks[0]?.id,
  );
  const [selectedLinkId, setSelectedLinkId] = useState<string>();
  const activeLinks = sectionLinks.filter(
    ({ id, targetId = id }) => targetId === activeSection,
  );
  const currentLink =
    activeLinks.find(({ id }) => id === selectedLinkId) ?? activeLinks[0];
  const { status } = useCanhMeSaleOffers();
  const flashSaleStatus = status === "ended" ? null : status;
  const flashSaleStatusId = useId();

  useEffect(() => {
    if (!sectionLinks.length) return;

    const intersecting = new Map<Element, IntersectionObserverEntry>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) intersecting.set(entry.target, entry);
          else intersecting.delete(entry.target);
        });
        // Prefer the topmost section in the band so short blocks
        // (e.g. "Ưu đãi đăng ký mới") stay active over the ones below them.
        const topmost = [...intersecting.keys()].sort(
          (a, b) =>
            a.getBoundingClientRect().top - b.getBoundingClientRect().top,
        )[0];
        if (topmost) setActiveSection(topmost.id);
      },
      { rootMargin: "-20% 0px -40% 0px", threshold: [0, 0.2, 0.5] },
    );

    const targetIds = new Set(
      sectionLinks.map(({ id, targetId = id }) => targetId),
    );
    targetIds.forEach((targetId) => {
      const section = document.getElementById(targetId);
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
            {sectionLinks.map(({ id, targetId = id, label, badge }) => (
              <a
                key={id}
                href={`#${targetId}`}
                className={
                  id === "flash-sale"
                    ? styles.flashSaleLink
                    : badge
                      ? styles.badgeLink
                      : undefined
                }
                aria-describedby={
                  id === "flash-sale" && flashSaleStatus
                    ? flashSaleStatusId
                    : undefined
                }
                aria-current={currentLink?.id === id ? "location" : undefined}
                onClick={() => {
                  setSelectedLinkId(id);
                  setActiveSection(targetId);
                }}
              >
                {label}
                {badge && (
                  <span className={styles.badge} data-tone={badge.tone}>
                    {badge.label}
                  </span>
                )}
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
