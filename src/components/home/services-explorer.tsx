"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import styles from "./infrastructure-services.module.css";

export type ExplorerGroup = {
  id: string;
  label: ReactNode;
  footer?: ReactNode;
  services: { id: string; summary: ReactNode; detail: ReactNode }[];
};

const desktopQuery = "(min-width: 1024px)";

/**
 * Tabs of services. From 1024px the open service sits beside the list and one
 * is always open; below that the same markup is an accordion.
 */
export function ServicesExplorer({ groups }: { groups: ExplorerGroup[] }) {
  const [activeGroup, setActiveGroup] = useState(0);
  const [selected, setSelected] = useState(() => groups.map(() => 0));
  const [collapsed, setCollapsed] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const openLinkedGroup = () => {
      const index = groups.findIndex(({ id }) => `#${id}` === location.hash);
      if (index < 0) return;
      flushSync(() => setActiveGroup(index));
      document.getElementById(groups[index].id)?.scrollIntoView();
    };
    const frame = requestAnimationFrame(openLinkedGroup);
    window.addEventListener("hashchange", openLinkedGroup);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", openLinkedGroup);
    };
  }, [groups]);

  useEffect(() => {
    const desktop = window.matchMedia(desktopQuery);
    const reopen = () => desktop.matches && setCollapsed(false);
    desktop.addEventListener("change", reopen);
    return () => desktop.removeEventListener("change", reopen);
  }, []);

  function openGroup(index: number) {
    setActiveGroup(index);
    setCollapsed(false);
  }

  function handleTabKey(event: KeyboardEvent, index: number) {
    const last = groups.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    openGroup(next);
    tabs.current[next]?.focus();
  }

  function toggleService(button: HTMLElement, index: number) {
    const isOpen = selected[activeGroup] === index && !collapsed;
    const top = button.getBoundingClientRect().top;
    flushSync(() => {
      setSelected((current) =>
        current.map((value, group) => (group === activeGroup ? index : value)),
      );
      setCollapsed(isOpen && !window.matchMedia(desktopQuery).matches);
    });
    // Closing a service above this one must not move the pressed row.
    window.scrollBy({
      top: button.getBoundingClientRect().top - top,
      behavior: "instant",
    });
  }

  return (
    <div className={styles.frame}>
      <div
        className={styles.tabs}
        role="tablist"
        aria-label="Nhóm dịch vụ hạ tầng"
      >
        {groups.map((group, index) => (
          <button
            key={group.id}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${group.id}-tab`}
            className={styles.tab}
            aria-selected={index === activeGroup}
            aria-controls={group.id}
            tabIndex={index === activeGroup ? 0 : -1}
            onClick={() => openGroup(index)}
            onKeyDown={(event) => handleTabKey(event, index)}
          >
            {group.label}
          </button>
        ))}
      </div>
      {groups.map((group, groupIndex) => (
        <div
          key={group.id}
          id={group.id}
          className={styles.group}
          role="tabpanel"
          aria-labelledby={`${group.id}-tab`}
          hidden={groupIndex !== activeGroup}
          data-few={group.services.length < 3 || undefined}
          style={{ "--services": group.services.length } as CSSProperties}
        >
          {group.services.map((service, index) => {
            const isSelected = selected[groupIndex] === index;
            const isOpen = isSelected && !collapsed;
            return (
              <article
                key={service.id}
                className={styles.service}
                data-catalog-service={service.id}
              >
                <button
                  type="button"
                  className={styles.summary}
                  aria-expanded={isOpen}
                  aria-controls={`${service.id}-goi`}
                  onClick={(event) => toggleService(event.currentTarget, index)}
                >
                  {service.summary}
                </button>
                <div
                  id={`${service.id}-goi`}
                  className={styles.detail}
                  hidden={!isOpen}
                >
                  {service.detail}
                </div>
              </article>
            );
          })}
          {group.footer}
        </div>
      ))}
    </div>
  );
}
