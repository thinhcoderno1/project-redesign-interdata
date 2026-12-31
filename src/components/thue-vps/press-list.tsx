"use client";

import { useId, useState, type ReactNode } from "react";
import styles from "./proof.module.css";

/** Heading, featured papers and the toggle for the remaining articles. */
export function PressList({
  total,
  featured,
  rest,
}: {
  total: number;
  featured: ReactNode;
  rest: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <div className={styles.pressHeading}>
        <h3 id="press-title">Báo chí viết về InterData</h3>
        <button
          type="button"
          className={styles.textButton}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          {open ? "Thu gọn" : `Xem tất cả ${total} bài báo`}
        </button>
      </div>
      {featured}
      <div id={id} hidden={!open}>
        {rest}
      </div>
    </>
  );
}
