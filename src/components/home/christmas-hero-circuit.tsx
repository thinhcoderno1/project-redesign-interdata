"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./christmas-hero.module.css";

type Trace = {
  startX: number;
  startY: number;
  elbowX: number;
  bendX: number;
  endX: number;
  endY: number;
  duration: string;
  delay: string;
};

const traceGap = 16;

function yAt(trace: Trace, x: number) {
  const fraction = (x - trace.elbowX) / (trace.bendX - trace.elbowX);
  return (
    trace.startY +
    Math.max(0, Math.min(1, fraction)) * (trace.endY - trace.startY)
  );
}

function traceClearance(trace: Trace, other: Trace, width: number) {
  const margin = traceGap / 2;
  const left = Math.max(
    0,
    Math.min(trace.startX, trace.endX) - margin,
    Math.min(other.startX, other.endX) - margin,
  );
  const right = Math.min(
    width,
    Math.max(trace.startX, trace.endX) + margin,
    Math.max(other.startX, other.endX) + margin,
  );
  if (left > right) return Infinity;

  // Between bends the gap changes linearly, so the endpoints and bends
  // identify the closest approach or a crossing.
  const differences = [
    left,
    right,
    trace.elbowX,
    trace.bendX,
    other.elbowX,
    other.bendX,
  ]
    .filter((x) => x >= left && x <= right)
    .map((x) => yAt(trace, x) - yAt(other, x));
  const low = Math.min(...differences);
  const high = Math.max(...differences);

  return low <= 0 && high >= 0 ? 0 : Math.min(Math.abs(low), Math.abs(high));
}

function placeTrace(
  trace: Trace,
  placed: Trace[],
  width: number,
  height: number,
) {
  const cost = (candidate: Trace) =>
    placed.reduce((total, other) => {
      const gap = traceClearance(candidate, other, width);
      return total + (gap === 0 ? 3 : Math.max(0, 1 - gap / traceGap));
    }, 0);

  let best = trace;
  let bestCost = cost(trace);
  if (bestCost === 0) return trace;

  const range = Math.min(84, height * 0.24);
  for (let distance = 4; distance <= range; distance += 4) {
    for (const offset of [-distance, distance]) {
      const startY = trace.startY + offset;
      const endY = trace.endY + offset;
      if (Math.min(startY, endY) < 5 || Math.max(startY, endY) > height - 5)
        continue;

      const candidate = { ...trace, startY, endY };
      const candidateCost = cost(candidate);
      if (candidateCost === 0) return candidate;
      if (candidateCost < bestCost) {
        best = candidate;
        bestCost = candidateCost;
      }
    }
  }

  return best;
}

function makeTraces(width: number, height: number, color: string) {
  // Seed each tile by color so resizing keeps the same arrangement of traces.
  let seed = Number.parseInt(color.slice(1), 16);
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const count = Math.min(16, Math.round((width * height) / 18000) + 3);
  const candidates = Array.from(
    { length: Math.round((width * height) / 9000) + 4 },
    () => {
      const direction = next() < 0.5 ? 1 : -1;
      const startX = direction === 1 ? 0 : width;
      const startY = next() * height;
      const elbowX = startX + direction * (20 + next() * width * 0.35);
      const diagonal = 15 + next() * 40;
      const bendX = elbowX + direction * diagonal;
      const endY = startY + (next() < 0.5 ? -diagonal : diagonal);
      const endX = bendX + direction * (10 + next() * width * 0.25);

      return {
        startX,
        startY,
        elbowX,
        bendX,
        endX,
        endY,
        duration: `${(3 + next() * 4).toFixed(1)}s`,
        delay: `${(-next() * 6).toFixed(1)}s`,
      };
    },
  );

  // Sample across the tile height so thinning the pattern doesn't leave all
  // the surviving traces bunched up at one end of the tile.
  const byHeight = [...candidates].sort(
    (a, b) => a.startY + a.endY - (b.startY + b.endY),
  );
  const selected = new Set(
    Array.from(
      { length: count },
      (_, index) =>
        byHeight[Math.floor(((index + 0.5) * byHeight.length) / count)],
    ),
  );
  const traces: Trace[] = [];
  for (const trace of candidates) {
    if (selected.has(trace))
      traces.push(placeTrace(trace, traces, width, height));
  }

  return traces.map(
    ({ startX, startY, elbowX, bendX, endX, endY, duration, delay }) => ({
      path: `M${startX} ${startY}H${elbowX}L${bendX} ${endY}H${endX}`,
      endX,
      endY,
      duration,
      delay,
    }),
  );
}

export function Circuit({
  color,
  portrait = false,
}: {
  color: string;
  portrait?: boolean;
}) {
  const artwork = useRef<SVGSVGElement>(null);
  const [{ width, height }, setSize] = useState({
    width: portrait ? 180 : 400,
    height: portrait ? 660 : 330,
  });

  useEffect(() => {
    const svg = artwork.current;
    if (!svg) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={artwork}
      className={styles.circuit}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      style={{ color }}
      aria-hidden="true"
    >
      {makeTraces(width, height, color).map((trace, index) => (
        <g key={index}>
          <path className={styles.trace} d={trace.path} />
          <path
            className={styles.signal}
            d={trace.path}
            style={{
              animationDuration: trace.duration,
              animationDelay: trace.delay,
            }}
          />
          <circle
            className={styles.circuitNode}
            cx={trace.endX}
            cy={trace.endY}
            r="3.2"
          />
        </g>
      ))}
    </svg>
  );
}
