import { useId, type CSSProperties } from "react";
import styles from "./christmas-hero.module.css";

const star =
  "M30 4l7.6 16.8 18.4 2-13.7 12.4 3.8 18.1L30 44.2 13.9 53.3l3.8-18.1L4 22.8l18.4-2z";
const sparkle = "M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3Z";
const colours = ["#ff5a64", "var(--gold)", "#28c840", "#5fb6ff", "#fff"];

export function ServerTree() {
  const rackColours = ["#9ee6c3", "#d8f5e6", "#6fcfa3", "#c1efd8"];

  return (
    <svg viewBox="0 0 200 330" className={styles.treeArt}>
      <path
        className={styles.twinkle}
        d={star}
        fill="var(--gold)"
        transform="translate(70 45)"
      />
      {Array.from({ length: 8 }, (_, row) => {
        const y = 96 + row * 23;
        return Array.from({ length: row + 1 }, (_, column) => {
          const x = 100 - (21 + row * 24) / 2 + column * 24;
          return (
            <g key={`${row}-${column}`}>
              <rect
                x={x}
                y={y}
                width="21"
                height="16"
                rx="3"
                fill={rackColours[(row + column) % 4]}
              />
              {(row + column) % 2 === 0 && (
                <circle
                  cx={x + 10.5}
                  cy={y + 8}
                  r="2.6"
                  fill={colours[(row + column * 2) % colours.length]}
                  className={styles.light}
                />
              )}
            </g>
          );
        });
      })}
      <rect x="92" y="286" width="16" height="16" fill="#7a4b2a" />
      <ellipse cx="100" cy="306" rx="96" ry="10" fill="#eef4ff" />
    </svg>
  );
}

export function Cloud() {
  return (
    <svg viewBox="0 0 300 240" className={styles.cloudArt}>
      <ellipse cx="150" cy="214" rx="92" ry="10" fill="#000" opacity=".18" />
      <g className={styles.cloudFloat}>
        <path
          d="M78 190 H224 A44 44 0 0 0 220 102 A62 62 0 0 0 102 92 A50 50 0 0 0 78 190Z"
          fill="#fff"
        />
        <path
          d="M78 190 H224 A44 44 0 0 0 236 170 H70 A50 50 0 0 0 78 190Z"
          fill="#dbe6ff"
        />
        <g className={styles.eyes} fill="var(--navy)">
          <ellipse cx="136" cy="146" rx="6" ry="8" />
          <ellipse cx="176" cy="146" rx="6" ry="8" />
        </g>
        <path
          d="M144 164 Q156 174 168 164"
          stroke="var(--navy)"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        <ellipse cx="120" cy="164" rx="9" ry="5" fill="#ffb3b8" />
        <ellipse cx="192" cy="164" rx="9" ry="5" fill="#ffb3b8" />
        <path
          d="M110 92 C120 40 180 22 214 58 C196 52 176 56 170 86Z"
          fill="var(--red-dark)"
        />
        <g className={styles.hatTip}>
          <path
            d="M214 58 C226 70 230 84 228 96"
            stroke="var(--red-dark)"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="228" cy="100" r="12" fill="#fff" />
        </g>
        <rect
          x="100"
          y="80"
          width="84"
          height="20"
          rx="10"
          fill="#fff"
          transform="rotate(-6 142 90)"
        />
      </g>
    </svg>
  );
}

export function HangingOrnaments() {
  const ornaments = [
    { x: 44, y: 110, radius: 26, color: "var(--red)" },
    { x: 84, y: 200, radius: 30, color: "var(--navy)" },
    { x: 124, y: 120, radius: 22, color: "var(--gold)" },
  ];

  return (
    <svg
      viewBox="0 0 160 330"
      className={styles.ornamentArt}
      preserveAspectRatio="xMidYMin meet"
    >
      {ornaments.map(({ x, y, radius, color }) => (
        <g className={styles.swing} key={x}>
          <line x1={x} y1="0" x2={x} y2={y} stroke="#33415f" strokeWidth="2" />
          <rect
            x={x - 7}
            y={y - 4}
            width="14"
            height="10"
            rx="2"
            fill="#c99a35"
          />
          <circle cx={x} cy={y + radius + 4} r={radius} fill={color} />
          <ellipse
            cx={x - 9}
            cy={y + radius - 6}
            rx="6"
            ry="9"
            fill="#fff"
            opacity=".45"
          />
          {x === 84 && (
            <path
              d="M56 240 Q84 252 112 240"
              stroke="var(--gold)"
              strokeWidth="3"
              fill="none"
              strokeDasharray="2 6"
            />
          )}
        </g>
      ))}
    </svg>
  );
}

export function Shield() {
  const id = useId();
  const outline =
    "M150 70 L220 96 V150 C220 196 192 224 150 242 C108 224 80 196 80 150 V96Z";

  return (
    <>
      <svg className={styles.hexagons}>
        <defs>
          <pattern
            id={`${id}-hex`}
            width="28"
            height="48.5"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M14 0 L28 8 V24 L14 32 L0 24 V8Z M14 32 V48.5"
              fill="none"
              stroke="var(--brand)"
              strokeOpacity=".1"
              strokeWidth="1.2"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}-hex)`} />
      </svg>
      <svg viewBox="0 0 300 300" className={styles.shieldArt}>
        <defs>
          <clipPath id={`${id}-shield`}>
            <path d={outline} />
          </clipPath>
        </defs>
        <g className={styles.shieldPulse}>
          <path d={outline} fill="var(--brand)" />
          <g clipPath={`url(#${id}-shield)`}>
            <rect
              className={styles.scan}
              x="70"
              y="150"
              width="160"
              height="10"
              fill="#fff"
            />
            <path
              d="M80 140 H220 M150 70 V168"
              stroke="var(--gold)"
              strokeWidth="14"
            />
          </g>
          <path
            d="M150 74 C130 50 104 56 114 72 C120 80 140 80 150 74 C160 80 180 80 186 72 C196 56 170 50 150 74Z"
            fill="var(--gold)"
            stroke="#d9a21f"
            strokeWidth="2"
          />
          <circle cx="150" cy="74" r="8" fill="#e8ad25" />
          <rect x="126" y="176" width="48" height="38" rx="7" fill="#fff" />
          <path
            d="M136 176 v-10 a14 14 0 0 1 28 0 v10"
            stroke="#fff"
            strokeWidth="7"
            fill="none"
          />
          <circle cx="150" cy="192" r="5" fill="var(--brand)" />
          <rect
            x="147.5"
            y="194"
            width="5"
            height="11"
            rx="2"
            fill="var(--brand)"
          />
        </g>
        <g fill="#1f7a55">
          <path d={sparkle} transform="translate(58 92) scale(1.3)" />
          <path d={sparkle} transform="translate(246 120)" />
          <path d={sparkle} transform="translate(236 226) scale(1.25)" />
          <path
            d={sparkle}
            transform="translate(70 214) scale(.9)"
            fill="var(--red)"
          />
        </g>
      </svg>
    </>
  );
}

export function Garland() {
  const bulbs = [
    [30, 16],
    [80, 18],
    [130, 30],
    [180, 40],
    [230, 36],
    [280, 28],
    [330, 20],
    [380, 14],
    [430, 16],
    [480, 22],
  ];

  return (
    <svg
      className={styles.garland}
      viewBox="0 0 520 70"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 18 C90 8 150 52 260 32 S430 6 520 26"
        stroke="#1b2c4f"
        strokeWidth="2.5"
        fill="none"
      />
      {bulbs.map(([x, y], index) => (
        <ellipse
          key={x}
          cx={x}
          cy={y + 10}
          rx="6"
          ry="9"
          fill={colours[index % colours.length]}
        />
      ))}
    </svg>
  );
}

export function Snowflakes() {
  const flakes = [
    [22, 14, 92],
    [10, 40, 56],
    [34, 56, 78],
    [18, 78, 40],
  ];

  return flakes.map(([left, top, size]) => (
    <svg
      key={top}
      className={styles.flake}
      style={{ left: `${left}%`, top: `${top}%`, width: size }}
      viewBox="-54 -54 108 108"
      fill="none"
      stroke="#cfe0ff"
      strokeWidth="3.5"
      strokeLinecap="round"
    >
      <path d="M0-12 L10.4-6 V6 L0 12 L-10.4 6 V-6Z" fill="#cfe0ff26" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M0-12V-44M0-28l-10-10M0-28l10-10" />
          <circle cx="0" cy="-47" r="3.5" fill="#cfe0ff" />
          <circle cx="-11" cy="-39" r="2.5" fill="var(--brand)" />
          <circle cx="11" cy="-39" r="2.5" fill="var(--brand)" />
        </g>
      ))}
    </svg>
  ));
}

const confettiColors = [
  "var(--red)",
  "var(--gold)",
  "var(--brand)",
  "#22b46b",
  "#fff",
  "var(--navy)",
];

function Ornament({ color, label }: { color: string; label: string }) {
  return (
    <>
      <svg className={styles.orb} viewBox="0 0 60 60">
        <rect x="25" y="2" width="10" height="8" rx="2" fill="#c99a35" />
        <circle cx="30" cy="34" r="24" fill={color} />
        <ellipse cx="22" cy="26" rx="5" ry="8" fill="#fff" opacity=".45" />
      </svg>
      <svg className={styles.confetti} viewBox="0 0 66 66" overflow="visible">
        <g transform="translate(33 33)">
          {Array.from({ length: 12 }, (_, index) => (
            <g key={index} transform={`rotate(${index * 30})`}>
              <rect
                x="-3.5"
                y="-3.5"
                width="7"
                height="7"
                rx="2"
                fill={confettiColors[index % confettiColors.length]}
              />
            </g>
          ))}
        </g>
      </svg>
      <span className={styles.orbLabel}>
        <i style={{ backgroundColor: color }} />
        {label}
      </span>
    </>
  );
}

function Gift({
  box,
  ribbon,
  discount,
}: {
  box: string;
  ribbon: string;
  discount: number;
}) {
  return (
    <div className={styles.giftBox}>
      <svg viewBox="0 0 60 60" overflow="visible">
        <rect x="4" y="21" width="52" height="35" rx="5" fill={box} />
        <rect x="26" y="21" width="8" height="35" fill={ribbon} />
        <rect x="4" y="21" width="52" height="5" fill="#000" opacity=".18" />
        <g className={styles.giftLid}>
          <rect x="2" y="10" width="56" height="12" rx="4" fill={box} />
          <rect x="26" y="10" width="8" height="12" fill={ribbon} />
          <path
            d="M30 10 C20-2 10 6 20 10 M30 10 C40-2 50 6 40 10"
            stroke={ribbon}
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      </svg>
      <span className={styles.giftBadge}>
        <small>Tiết kiệm</small>
        {discount}%
      </span>
    </div>
  );
}

function StarMedallion() {
  return (
    <div className={styles.starCard}>
      <svg className={styles.starFace} viewBox="0 0 60 60">
        <path d={star} fill="var(--gold)" />
      </svg>
      <span className={styles.medallion}>
        <small>Noel</small>Ưu đãi
      </span>
    </div>
  );
}

export function GiftPattern() {
  const items = [
    <Gift key="red-gold" box="var(--red)" ribbon="var(--gold)" discount={35} />,
    <Ornament key="vps" color="var(--brand)" label="VPS" />,
    <Gift key="blue-white" box="var(--brand)" ribbon="#fff" discount={45} />,
    <StarMedallion key="star-top" />,
    <StarMedallion key="star-middle" />,
    <Gift key="gold-red" box="var(--gold)" ribbon="var(--red)" discount={55} />,
    <Ornament key="cloud" color="var(--red)" label="Cloud" />,
    <Gift
      key="navy-gold"
      box="var(--navy)"
      ribbon="var(--gold)"
      discount={66}
    />,
    <Gift
      key="blue-gold"
      box="var(--brand)"
      ribbon="var(--gold)"
      discount={45}
    />,
    <Ornament key="hosting" color="#e8a50f" label="Hosting" />,
    <StarMedallion key="star-bottom" />,
    <Gift key="red-white" box="var(--red)" ribbon="#fff" discount={66} />,
  ];

  return (
    <div className={styles.pattern}>
      {items.map((item, index) => (
        <div
          className={styles.patternItem}
          key={item.key}
          style={{ "--delay": `${index * -550}ms` } as CSSProperties}
        >
          {item}
        </div>
      ))}
    </div>
  );
}

const circuitPaths = [
  "M-8 19H29L51 37H76",
  "M108 7H72L58 21H31",
  "M-4 44H22L38 31H48",
  "M0 58H35L52 70H87",
  "M105 50H68L56 44H39",
  "M105 64H87L72 56H58",
  "M-5 85H20L38 74H54",
  "M110 95H73L59 85H36",
  "M-6 98H29L37 92H58",
];

export function Circuit({ color }: { color: string }) {
  return (
    <svg
      className={styles.circuit}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      fill="none"
      stroke={color}
    >
      {circuitPaths.map((path) => (
        <path key={path} d={path} vectorEffect="non-scaling-stroke" />
      ))}
      {circuitPaths.slice(2, 7).map((path) => (
        <path
          key={path}
          className={styles.signal}
          d={path}
          pathLength="100"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

const snowPoints = [
  [6, 4],
  [72, 3],
  [33, 11],
  [87, 15],
  [13, 21],
  [50, 25],
  [97, 29],
  [65, 34],
  [4, 40],
  [19, 48],
  [87, 54],
  [44, 56],
  [62, 61],
  [29, 66],
  [95, 69],
  [12, 76],
  [54, 81],
  [71, 85],
  [6, 91],
  [40, 94],
  [83, 97],
];

export function Snow() {
  return (
    <div className={styles.snow}>
      {snowPoints.map(([x, y], index) => (
        <i
          key={y}
          style={{ left: `${x}%`, top: `${y}%`, width: 2 + (index % 3) }}
        />
      ))}
    </div>
  );
}
