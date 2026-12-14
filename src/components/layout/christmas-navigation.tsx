import type { CSSProperties } from "react";
import styles from "./christmas-navigation.module.css";

const snow = [
  { x: 4, size: 4, duration: 8, delay: -2, drift: 14 },
  { x: 11, size: 3, duration: 10, delay: -6.3, drift: -12 },
  { x: 19, size: 12, duration: 9, delay: -5, drift: 16, flake: true },
  { x: 26, size: 4, duration: 7, delay: -0.6, drift: -14 },
  { x: 34, size: 3, duration: 9, delay: -6.8, drift: 10 },
  { x: 42, size: 11, duration: 10, delay: -3, drift: -18, flake: true },
  { x: 50, size: 4, duration: 8, delay: -2.4, drift: 11 },
  { x: 58, size: 3, duration: 9, delay: -7, drift: -11 },
  { x: 66, size: 10, duration: 11, delay: -6, drift: 14, flake: true },
  { x: 74, size: 4, duration: 8, delay: -3.2, drift: -13 },
  { x: 82, size: 3, duration: 10, delay: -1.9, drift: 12 },
  { x: 90, size: 12, duration: 9, delay: -6.8, drift: -16, flake: true },
  { x: 96, size: 4, duration: 8, delay: -4.8, drift: -12 },
];

export function ChristmasLogoDecoration() {
  return (
    <span className={styles.logoDecoration} aria-hidden="true">
      <span className={styles.hat}>
        <i />
      </span>
    </span>
  );
}

export function ChristmasSnow() {
  return (
    <div className={styles.snowfall} aria-hidden="true">
      {snow.map(({ x, size, duration, delay, drift, flake }) => (
        <span
          key={x}
          className={flake ? styles.flake : styles.speck}
          style={
            {
              left: `${x}%`,
              "--size": `${size}px`,
              "--duration": `${duration}s`,
              "--delay": `${delay}s`,
              "--drift": `${drift}px`,
            } as CSSProperties
          }
        >
          {flake ? "❄︎" : null}
        </span>
      ))}
    </div>
  );
}
