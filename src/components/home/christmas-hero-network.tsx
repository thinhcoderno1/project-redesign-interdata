"use client";

import { useEffect, useRef } from "react";
import styles from "./christmas-hero.module.css";

type Point = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
};

const connectionRadius = 110;

export function NetworkMesh() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let points: Point[] = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 0;
    let inView = false;
    let frame: number | null = null;
    let previousTime: number | null = null;

    const draw = () => {
      context.clearRect(0, 0, width, height);

      for (let index = 0; index < points.length; index++) {
        const point = points[index];
        for (let next = index + 1; next < points.length; next++) {
          const other = points[next];
          const dx = point.x - other.x;
          const dy = point.y - other.y;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared >= connectionRadius * connectionRadius) continue;

          context.globalAlpha =
            (1 - Math.sqrt(distanceSquared) / connectionRadius) * 0.28;
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(other.x, other.y);
          context.stroke();
        }
      }

      context.globalAlpha = 1;
      for (const point of points) {
        context.fillStyle = point.color;
        context.beginPath();
        context.arc(point.x, point.y, 2, 0, Math.PI * 2);
        context.fill();
      }
    };

    const resize = () => {
      const nextWidth = canvas.clientWidth;
      const nextHeight = canvas.clientHeight;
      const nextRatio = Math.min(window.devicePixelRatio || 1, 2);
      if (
        nextWidth === width &&
        nextHeight === height &&
        nextRatio === pixelRatio
      )
        return;

      width = nextWidth;
      height = nextHeight;
      pixelRatio = nextRatio;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.strokeStyle = "#8fb4ff";

      const count = Math.min(96, Math.round((width * height) / 4200));
      points = Array.from({ length: count }, () => {
        const tone = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.021,
          vy: (Math.random() - 0.5) * 0.021,
          color:
            tone < 0.09 ? "#ffc94ad9" : tone < 0.18 ? "#e5323bd9" : "#8fb4ffd9",
        };
      });
      draw();
    };

    function animate(time: number) {
      const elapsed =
        previousTime === null ? 0 : Math.min(time - previousTime, 50);
      previousTime = time;

      for (const point of points) {
        point.x += point.vx * elapsed;
        point.y += point.vy * elapsed;

        if (point.x < 0 || point.x > width) {
          point.x = Math.max(0, Math.min(width, point.x));
          point.vx *= -1;
        }
        if (point.y < 0 || point.y > height) {
          point.y = Math.max(0, Math.min(height, point.y));
          point.vy *= -1;
        }
      }

      draw();
      frame = requestAnimationFrame(animate);
    }

    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      previousTime = null;
    }

    function updateMotion() {
      if (!inView || motionPreference.matches) {
        stop();
      } else if (frame === null) {
        frame = requestAnimationFrame(animate);
      }
    }

    const resizeObserver = new ResizeObserver(resize);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateMotion();
    });

    resize();
    resizeObserver.observe(canvas);
    intersectionObserver.observe(canvas);
    motionPreference.addEventListener("change", updateMotion);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      motionPreference.removeEventListener("change", updateMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.mesh} aria-hidden="true" />;
}
