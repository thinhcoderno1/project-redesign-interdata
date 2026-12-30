'use client';

import { useEffect, useRef } from 'react';

type Ctx = CanvasRenderingContext2D;
type Vec = [number, number, number, number];
type Led = { x: number; y: number; s: number; c: string; p: number; v: number; a: number };

const START_WITHIN = 1500;

/**
 * Nền hero InterData, vẽ hoàn toàn bằng canvas.
 * Đặt làm phần tử con đầu tiên của <section className="relative overflow-hidden">,
 * nội dung hero nằm sau nó và có position: relative.
 */
export default function HeroBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    // Dựng cảnh khá nặng trên máy yếu: để menu và nút bấm sẵn sàng trước,
    // rồi mới vẽ khi trình duyệt rảnh (chậm nhất sau START_WITHIN).
    let stop = () => {};
    const start = () => {
      stop = startHeroScene(canvas);
    };
    if (!('requestIdleCallback' in window)) {
      const timer = setTimeout(start, 200);
      return () => {
        clearTimeout(timer);
        stop();
      };
    }
    const idle = requestIdleCallback(start, { timeout: START_WITHIN });
    return () => {
      cancelIdleCallback(idle);
      stop();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'block',
        width: '100%',
        height: '100%',
        background: 'linear-gradient(#020a1c, #03143a 55%, #06296f)',
      }}
    />
  );
}

function startHeroScene(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext('2d');
  const parent = canvas.parentElement;
  if (!context || !parent) return () => {};
  const ctx: Ctx = context;
  const host: HTMLElement = parent;

  const TAU = Math.PI * 2;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, cx = 0, horizon = 0, R = 0, gy = 0, dpr = 1;
  let back: HTMLCanvasElement | null = null;
  let front: HTMLCanvasElement | null = null;
  let leds: Led[] = [];
  let raf = 0, last = 0, clock = 0, visible = true;

  // Bộ sinh số ngẫu nhiên cố định để cảnh luôn giống nhau ở mỗi lần tải
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  // Điểm mạng rải đều trên mặt cầu và các đường nối với điểm gần nhất
  const LED_COLORS = ['#ffc766', '#7fe3ff', '#4d94ff'];
  const N = 2400;
  const pts: Vec[] = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996323;
    const j = 0.022;
    const v = [
      Math.cos(a) * r + (rnd() - 0.5) * j,
      y + (rnd() - 0.5) * j,
      Math.sin(a) * r + (rnd() - 0.5) * j,
    ];
    const len = Math.hypot(v[0], v[1], v[2]);
    pts.push([v[0] / len, v[1] / len, v[2] / len, rnd()]);
  }
  // Lớp chấm mịn phủ mặt cầu
  const dust: Vec[] = [];
  for (let i = 0; i < 5200; i++) {
    const y = 1 - (2 * (i + 0.5)) / 5200, q = Math.sqrt(1 - y * y), a = i * 2.39996323;
    dust.push([Math.cos(a) * q, y, Math.sin(a) * q, 0]);
  }
  const links: [number, number, number][] = [];
  for (let i = 0; i < N; i++) {
    const near: [number, number][] = [];
    for (let k = Math.max(0, i - 120); k < Math.min(N, i + 120); k++) {
      if (k <= i) continue;
      const dx = pts[i][0] - pts[k][0], dy = pts[i][1] - pts[k][1], dz = pts[i][2] - pts[k][2];
      const d = dx * dx + dy * dy + dz * dz;
      if (d < 0.015) near.push([d, k]);
    }
    near.sort((a, b) => a[0] - b[0]);
    near.slice(0, 3).forEach((n) => links.push([i, n[1], rnd()]));
  }

  const layer = (): [HTMLCanvasElement, Ctx] => {
    const c = document.createElement('canvas');
    c.width = canvas.width;
    c.height = canvas.height;
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [c, g];
  };

  // Phối cảnh một điểm tụ: X ngang, Y cao, z xa
  const px = (X: number, z: number) => cx + ((X / z) * W) / 2;
  const py = (Y: number, z: number) => horizon - ((Y / z) * Math.max(W, 900)) / 2;
  const quad = (g: Ctx, X: number, z0: number, z1: number, y0: number, y1: number) => {
    g.beginPath();
    g.moveTo(px(X, z0), py(y0, z0));
    g.lineTo(px(X, z1), py(y0, z1));
    g.lineTo(px(X, z1), py(y1, z1));
    g.lineTo(px(X, z0), py(y1, z0));
    g.closePath();
  };

  function paintBack() {
    const [c, g] = layer();
    let f = g.createLinearGradient(0, 0, 0, horizon);
    f.addColorStop(0, '#020a1c');
    f.addColorStop(0.55, '#03143a');
    f.addColorStop(1, '#06296f');
    g.fillStyle = f;
    g.fillRect(0, 0, W, H);

    // Thân cầu và quầng sáng viền
    f = g.createRadialGradient(cx, gy, R * 0.72, cx, gy, R);
    f.addColorStop(0, 'rgba(0,67,236,0)');
    f.addColorStop(0.72, 'rgba(0,67,236,0.10)');
    f.addColorStop(0.94, 'rgba(24,104,255,0.34)');
    f.addColorStop(1, 'rgba(96,170,255,0.62)');
    g.fillStyle = f;
    g.beginPath();
    g.arc(cx, gy, R, 0, TAU);
    g.fill();
    f = g.createRadialGradient(cx, gy, R, cx, gy, R * 1.09);
    f.addColorStop(0, 'rgba(58,136,255,0.55)');
    f.addColorStop(0.18, 'rgba(20,92,255,0.24)');
    f.addColorStop(1, 'rgba(0,67,236,0)');
    g.fillStyle = f;
    g.beginPath();
    g.arc(cx, gy, R * 1.09, 0, TAU);
    g.arc(cx, gy, R, 0, TAU, true);
    g.fill();
    f = g.createLinearGradient(0, 0, W, 0);
    f.addColorStop(0, 'rgba(143,197,255,0.25)');
    f.addColorStop(0.5, 'rgba(226,241,255,0.95)');
    f.addColorStop(1, 'rgba(143,197,255,0.25)');
    g.strokeStyle = f;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(cx, gy, R, 0, TAU);
    g.stroke();
    back = c;
  }

  function paintFront() {
    const [c, g] = layer();
    leds = [];
    seed = 11;
    // Sàn phản chiếu
    let f = g.createLinearGradient(0, horizon, 0, H);
    f.addColorStop(0, '#083291');
    f.addColorStop(0.2, '#041a4c');
    f.addColorStop(1, '#020c24');
    g.fillStyle = f;
    g.fillRect(0, horizon, W, H - horizon);
    g.strokeStyle = 'rgba(110,170,255,0.13)';
    g.lineWidth = 1;
    for (let i = -9; i <= 9; i++) {
      g.beginPath();
      g.moveTo(cx, horizon);
      g.lineTo(cx + i * W * 0.16, H + 40);
      g.stroke();
    }

    const TOP = 0.6, BASE = -0.075, STEP = 0.2, ROWS = 20;
    for (const side of [-1, 1]) {
      // Phần tủ ở xa hòa vào đường chân trời
      quad(g, side, 18, 400, BASE, TOP);
      g.fillStyle = 'rgb(6,34,96)';
      g.fill();
      for (let n = 90; n >= 0; n--) {
        const z0 = 0.86 + n * STEP, z1 = z0 + STEP * 0.95;
        const fog = Math.min(1, (z0 - 0.86) / 5.2);
        const mix = (a: number, b: number) => Math.round(a + (b - a) * fog);
        // Vỏ tủ
        quad(g, side, z0, z0 + STEP, BASE, TOP);
        g.fillStyle = `rgb(${mix(2, 6)},${mix(8, 34)},${mix(22, 96)})`;
        g.fill();
        // Mặt tủ
        quad(g, side, z0 + STEP * 0.07, z1, BASE + 0.035, TOP - 0.03);
        g.fillStyle = `rgb(${mix(5, 8)},${mix(18, 42)},${mix(46, 112)})`;
        g.fill();
        g.strokeStyle = `rgba(108,168,255,${0.26 - fog * 0.2})`;
        g.lineWidth = 1;
        g.stroke();
        if (z0 > 5) continue;
        // Từng khay máy chủ và đèn trạng thái
        const a = z0 + STEP * 0.14, b = z0 + STEP * 0.88;
        const h = (TOP - 0.05 - (BASE + 0.055)) / ROWS;
        for (let r = 0; r < ROWS; r++) {
          const y = BASE + 0.055 + r * h;
          quad(g, side, a, b, y + h * 0.16, y + h * 0.86);
          g.fillStyle = `rgba(${rnd() > 0.88 ? '22,66,150' : '11,36,84'},${0.75 - fog * 0.5})`;
          g.fill();
          // Viền sáng mảnh ở mép trên khay
          if (z0 < 2.6) {
            g.strokeStyle = `rgba(120,176,255,${0.2 - fog * 0.3})`;
            g.lineWidth = 0.7;
            g.beginPath();
            g.moveTo(px(side, a), py(y + h * 0.86, a));
            g.lineTo(px(side, b), py(y + h * 0.86, b));
            g.stroke();
          }
          const size = Math.max(0.55, Math.min(2.1, (h * 0.13 * W) / 2 / z0));
          const count = z0 < 2.4 ? 3 : 1;
          for (let k = 0; k < count; k++) {
            const z = a + (b - a) * (0.1 + k * 0.085);
            const t = rnd();
            if (rnd() > 0.78) continue;
            leds.push({
              x: px(side, z), y: py(y + h * 0.5, z), s: size,
              c: t > 0.9 ? '#ffc766' : t > 0.5 ? '#7fe3ff' : '#4d94ff',
              p: rnd() * TAU, v: 0.6 + rnd() * 2.6, a: 0.95 - fog * 0.6,
            });
          }
        }
      }
      // Dải đèn chạy dọc nóc và chân tủ
      for (const [y, w, al] of [[TOP, 2.4, 0.95], [BASE, 1.8, 0.7]]) {
        const x0 = px(side, 0.86), x1 = px(side, 400);
        f = g.createLinearGradient(x0, 0, x1, 0);
        f.addColorStop(0, `rgba(40,120,255,${al * 0.75})`);
        f.addColorStop(1, `rgba(190,222,255,${al})`);
        g.strokeStyle = f;
        g.shadowColor = '#1f6dff';
        g.shadowBlur = 16 * dpr;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x0, py(y, 0.86));
        g.lineTo(x1, py(y, 400));
        g.stroke();
        g.shadowBlur = 0;
      }
    }

    // Quầng sáng nơi đường chân trời
    g.globalCompositeOperation = 'lighter';
    g.save();
    g.translate(cx, horizon);
    g.scale(1, 0.3);
    f = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.42);
    f.addColorStop(0, 'rgba(150,200,255,0.95)');
    f.addColorStop(0.12, 'rgba(52,124,255,0.42)');
    f.addColorStop(1, 'rgba(0,67,236,0)');
    g.fillStyle = f;
    g.fillRect(-W / 2, -W / 2, W, W);
    g.restore();
    front = c;
  }

  function resize() {
    const box = host.getBoundingClientRect();
    const w = canvas.offsetWidth || host.offsetWidth || box.width;
    const h = canvas.offsetHeight || host.offsetHeight || box.height;
    if (!w || !h) return;
    W = w;
    H = h;
    dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 1.5 : 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    cx = W / 2;
    horizon = H * 0.86;
    R = Math.max(W * 0.74, 520);
    gy = Math.max(18, H * 0.05) + R;
    paintBack();
    paintFront();
    draw();
  }

  // Gom nét vẽ theo độ sáng để mỗi khung hình chỉ cần vài lệnh vẽ
  const LEVELS = 8;
  const level = (k: number) => Math.min(LEVELS - 1, Math.floor(k * LEVELS));
  const paths = () => Array.from({ length: LEVELS }, () => new Path2D());
  const dot = (path: Path2D, x: number, y: number, r: number) => {
    path.moveTo(x + r, y);
    path.arc(x, y, r, 0, TAU);
  };

  function draw() {
    if (!back || !front) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(back, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spin = clock * 0.022, cs = Math.cos(spin), sn = Math.sin(spin);
    const ct = Math.cos(0.5), st = Math.sin(0.5);
    const place = ([x, y, z]: Vec): Vec => {
      const x1 = x * cs + z * sn, z1 = z * cs - x * sn;
      const y1 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      const edge = Math.sqrt(x1 * x1 + y1 * y1);
      const k = Math.max(0, (edge - 0.5) / 0.5);
      return [cx + x1 * R, gy - y1 * R, z2, k * k];
    };
    const off = (p: Vec) => p[2] < 0 || p[1] > horizon || p[0] < -40 || p[0] > W + 40;

    const fine = paths(), lines = paths(), nodes = paths(), halos = paths(), packets = paths();
    if (W >= 768) {
      for (const d of dust) {
        const p = place(d);
        if (!off(p)) fine[level(p[3])].rect(p[0], p[1], 1.2, 1.2);
      }
    }
    const P = pts.map(place);
    for (const [a, b, t] of links) {
      const A = P[a], B = P[b];
      if (off(A) || off(B)) continue;
      const l = level(A[3]);
      lines[l].moveTo(A[0], A[1]);
      lines[l].lineTo(B[0], B[1]);
      if (t > 0.93) {
        // Gói dữ liệu di chuyển trên đường nối
        const u = (clock * 0.35 + t * 40) % 1;
        dot(packets[l], A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, 1.7);
      }
    }
    for (let i = 0; i < N; i++) {
      const p = P[i];
      if (off(p)) continue;
      const hub = pts[i][3] > 0.965, l = level(p[3]);
      if (hub) dot(halos[l], p[0], p[1], 7);
      dot(nodes[l], p[0], p[1], hub ? 2.6 : 1.2);
    }
    ctx.lineWidth = 0.8;
    for (let l = 0; l < LEVELS; l++) {
      const k = (l + 0.5) / LEVELS;
      ctx.fillStyle = `rgba(106,174,255,${0.08 + 0.5 * k})`;
      ctx.fill(fine[l]);
      ctx.strokeStyle = `rgba(110,178,255,${0.07 + 0.5 * k})`;
      ctx.stroke(lines[l]);
      ctx.fillStyle = `rgba(226,242,255,${0.2 + 0.8 * k})`;
      ctx.fill(packets[l]);
      ctx.fillStyle = `rgba(70,150,255,${0.05 + 0.25 * k})`;
      ctx.fill(halos[l]);
      ctx.fillStyle = `rgba(190,222,255,${0.14 + 0.8 * k})`;
      ctx.fill(nodes[l]);
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(front, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const color of LED_COLORS) {
      const lit = paths();
      for (const l of leds) {
        if (l.c !== color) continue;
        const a = l.a * (0.45 + 0.55 * Math.abs(Math.sin(clock * l.v + l.p)));
        dot(lit[level(a)], l.x, l.y, l.s);
      }
      ctx.fillStyle = color;
      for (let l = 0; l < LEVELS; l++) {
        ctx.globalAlpha = (l + 0.5) / LEVELS;
        ctx.fill(lit[l]);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Máy yếu: nếu trình duyệt không theo kịp thì giữ khung hình tĩnh
  let still = false, slow = 0, prev = 0;

  function loop(t: number) {
    raf = requestAnimationFrame(loop);
    if (prev && !document.hidden) slow = t - prev > 60 ? slow + 1 : Math.max(0, slow - 0.25);
    prev = t;
    if (slow > 20) {
      still = true;
      cancelAnimationFrame(raf);
      return;
    }
    if (t - last < (W < 768 ? 48 : 38)) return;
    clock += Math.min(0.1, (t - last) / 1000);
    last = t;
    draw();
  }
  function sync() {
    cancelAnimationFrame(raf);
    prev = 0;
    if (visible && !still && !motion.matches) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    } else {
      draw();
    }
  }

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver((e) => {
    visible = e[e.length - 1].isIntersecting;
    sync();
  });
  io.observe(host);
  motion.addEventListener('change', sync);
  resize();
  sync();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    motion.removeEventListener('change', sync);
  };
}
