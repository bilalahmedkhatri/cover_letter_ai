"use client";

import { useEffect, useRef } from "react";

// Direct SVG markup from FaRegSnowflake in react-icons/fa (Font Awesome, CC BY 4.0).
// Explicit square intrinsic dimensions prevent Firefox drawImage from squashing viewBox-only SVGs.
// Keep serialization and image decoding outside the animation loop; no react-dom/server.
const SNOWFLAKE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 448 512" preserveAspectRatio="xMidYMid meet" fill="white"><path d="M440.1 355.2l-39.2-23 34.1-9.3c8.4-2.3 13.4-11.1 11.1-19.6l-4.1-15.5c-2.2-8.5-10.9-13.6-19.3-11.3L343 298.2 271.2 256l71.9-42.2 79.7 21.7c8.4 2.3 17-2.8 19.3-11.3l4.1-15.5c2.2-8.5-2.7-17.3-11.1-19.6l-34.1-9.3 39.2-23c7.5-4.4 10.1-14.2 5.8-21.9l-7.9-13.9c-4.3-7.7-14-10.3-21.5-5.9l-39.2 23 9.1-34.7c2.2-8.5-2.7-17.3-11.1-19.6l-15.2-4.1c-8.4-2.3-17 2.8-19.3 11.3l-21.3 81-71.9 42.2v-84.5L306 70.4c6.1-6.2 6.1-16.4 0-22.6l-11.1-11.3c-6.1-6.2-16.1-6.2-22.2 0l-24.9 25.4V16c0-8.8-7-16-15.7-16h-15.7c-8.7 0-15.7 7.2-15.7 16v46.1l-24.9-25.4c-6.1-6.2-16.1-6.2-22.2 0L142.1 48c-6.1 6.2-6.1 16.4 0 22.6l58.3 59.3v84.5l-71.9-42.2-21.3-81c-2.2-8.5-10.9-13.6-19.3-11.3L72.7 84c-8.4 2.3-13.4 11.1-11.1 19.6l9.1 34.7-39.2-23c-7.5-4.4-17.1-1.8-21.5 5.9l-7.9 13.9c-4.3 7.7-1.8 17.4 5.8 21.9l39.2 23-34.1 9.1c-8.4 2.3-13.4 11.1-11.1 19.6L6 224.2c2.2 8.5 10.9 13.6 19.3 11.3l79.7-21.7 71.9 42.2-71.9 42.2-79.7-21.7c-8.4-2.3-17 2.8-19.3 11.3l-4.1 15.5c-2.2 8.5 2.7 17.3 11.1 19.6l34.1 9.3-39.2 23c-7.5 4.4-10.1 14.2-5.8 21.9L10 391c4.3 7.7 14 10.3 21.5 5.9l39.2-23-9.1 34.7c-2.2 8.5 2.7 17.3 11.1 19.6l15.2 4.1c8.4 2.3 17-2.8 19.3-11.3l21.3-81 71.9-42.2v84.5l-58.3 59.3c-6.1 6.2-6.1 16.4 0 22.6l11.1 11.3c6.1 6.2 16.1 6.2 22.2 0l24.9-25.4V496c0 8.8 7 16 15.7 16h15.7c8.7 0 15.7-7.2 15.7-16v-46.1l24.9 25.4c6.1 6.2 16.1 6.2 22.2 0l11.1-11.3c6.1-6.2 6.1-16.4 0-22.6l-58.3-59.3v-84.5l71.9 42.2 21.3 81c2.2 8.5 10.9 13.6 19.3 11.3L375 428c8.4-2.3 13.4-11.1 11.1-19.6l-9.1-34.7 39.2 23c7.5 4.4 17.1 1.8 21.5-5.9l7.9-13.9c4.6-7.5 2.1-17.3-5.5-21.7z"/></svg>`;

export interface HeaderSnowOverlayProps {
  /** Defaults by viewport: mobile 20, tablet (768px+) 35, large (1024px+) 55. */
  intensity?: number;
  speed?: number;
  iconSize?: number;
  rotationSpeed?: number;
  /** 1.2 for visible testing; try 0.05–0.1 for a slow seasonal build-up. */
  accumulationRate?: number;
  resetKey?: number;
}

type Flake = {
  x: number;
  y: number;
  icon: boolean;
  scale: number;
  velocity: number;
  angle: number;
  spin: number;
  phase: number;
};

const PILE_RESOLUTION = 2;
const finite = (value: number, fallback: number) => Number.isFinite(value) ? value : fallback;
let snowflakeImage: HTMLImageElement | undefined;
function getSnowflakeImage() {
  if (!snowflakeImage) {
    snowflakeImage = new Image();
    snowflakeImage.src = `data:image/svg+xml,${encodeURIComponent(SNOWFLAKE_SVG)}`;
  }
  return snowflakeImage;
}

export default function HeaderSnowOverlay({
  intensity,
  speed = 0.6,
  iconSize = 10,
  rotationSpeed = 2.5,
  accumulationRate = 0.7,
  resetKey = 0,
}: HeaderSnowOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pileRef = useRef(new Float32Array(0));
  const settings = useRef({ intensity, speed, iconSize, rotationSpeed, accumulationRate });

  useEffect(() => {
    settings.current = { intensity, speed, iconSize, rotationSpeed, accumulationRate };
  }, [intensity, speed, iconSize, rotationSpeed, accumulationRate]);

  useEffect(() => {
    pileRef.current.fill(0);
  }, [resetKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const icon = getSnowflakeImage();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tablet = window.matchMedia("(min-width: 768px)");
    const large = window.matchMedia("(min-width: 1024px)");
    let width = 0;
    let height = 0;
    let dpr = 0;
    let frame = 0;
    let previousTime = 0;
    let flakes: Flake[] = [];
    let smoothingBuffer = new Float32Array(0);

    function resize() {
      const bounds = canvas!.getBoundingClientRect();
      const nextWidth = bounds.width;
      const nextHeight = bounds.height;
      const nextDpr = window.devicePixelRatio || 1;
      if (nextWidth === width && nextHeight === height && nextDpr === dpr) return;

      const oldPile = pileRef.current;
      const nextPile = new Float32Array(Math.ceil(nextWidth / PILE_RESOLUTION) + 1);
      // Resample the existing drifts instead of clearing them on viewport/menu changes.
      for (let i = 0; i < nextPile.length; i++) {
        const position = i / Math.max(1, nextPile.length - 1) * Math.max(0, oldPile.length - 1);
        const left = Math.floor(position);
        const fraction = position - left;
        nextPile[i] = Math.min(nextHeight * 0.85,
          (oldPile[left] || 0) * (1 - fraction) + (oldPile[left + 1] || oldPile[left] || 0) * fraction);
      }
      if (width > 0 && height > 0) {
        for (const flake of flakes) {
          flake.x *= nextWidth / width;
          flake.y *= nextHeight / height;
        }
      }
      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      pileRef.current = nextPile;
      smoothingBuffer = new Float32Array(nextPile.length);
      canvas!.width = Math.max(1, Math.round(width * dpr));
      canvas!.height = Math.max(1, Math.round(height * dpr));
      context!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createFlake(initial = false): Flake {
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -24,
        icon: Math.random() < 0.35,
        scale: 0.6 + Math.random() * 0.7,
        velocity: 18 + Math.random() * 28,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.8,
        phase: Math.random() * Math.PI * 2,
      };
    }

    function draw(time: number) {
      // A monitor/DPR change need not trigger ResizeObserver.
      if ((window.devicePixelRatio || 1) !== dpr) resize();
      const dt = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      const config = settings.current;
      const responsiveIntensity = large.matches ? 40 : tablet.matches ? 25 : 15;
      const count = Math.min(1000, Math.max(0, Math.round(finite(config.intensity ?? responsiveIntensity, responsiveIntensity))));
      const fallSpeed = Math.max(0, finite(config.speed, 0.8));
      const size = Math.min(128, Math.max(0, finite(config.iconSize, 16)));
      const rotation = finite(config.rotationSpeed, 1);
      const accumulation = Math.max(0, finite(config.accumulationRate, 1.2));
      const pile = pileRef.current;
      context!.clearRect(0, 0, width, height);

      if (!motion.matches && width > 0 && height > 0 && !document.hidden) {
        while (flakes.length < count) flakes.push(createFlake(true));
        flakes.length = count;
        for (let i = 0; i < flakes.length; i++) {
          const flake = flakes[i];
          const radius = flake.icon ? size * flake.scale / 2 : flake.scale * 1.6;
          flake.y += flake.velocity * fallSpeed * dt;
          flake.x = ((flake.x + Math.sin(time / 1600 + flake.phase) * 9 * fallSpeed * dt) % width + width) % width;
          flake.angle += flake.spin * rotation * dt;
          const column = Math.min(pile.length - 1, Math.floor(flake.x / PILE_RESOLUTION));
          if (flake.y + radius >= height - pile[column]) {
            if (fallSpeed > 0) {
              // Spread each landing over a soft mound; accumulation is linear in rate.
              const spread = Math.max(3, Math.ceil(radius / PILE_RESOLUTION));
              for (let offset = -spread; offset <= spread; offset++) {
                const index = column + offset;
                if (index < 0 || index >= pile.length) continue;
                const weight = Math.exp(-2 * (offset / spread) ** 2);
                pile[index] = Math.min(height * 0.85, pile[index] + 0.65 * accumulation * weight);
              }
            }
            flakes[i] = createFlake();
            continue;
          }
          context!.save();
          context!.translate(flake.x, flake.y);
          context!.globalAlpha = 0.65 + flake.scale * 0.2;
          if (flake.icon && icon.complete && icon.naturalWidth > 0) {
            context!.rotate(flake.angle);
            context!.drawImage(icon, -radius, -radius, radius * 2, radius * 2);
          } else {
            context!.fillStyle = "#fff";
            context!.beginPath();
            context!.arc(0, 0, flake.icon ? 1.5 : radius, 0, Math.PI * 2);
            context!.fill();
          }
          context!.restore();
        }

        // Frame-rate independent diffusion keeps drifts smooth without erasing volume.
        const smoothing = 1 - Math.exp(-dt * 2);
        for (let i = 0; i < pile.length; i++) {
          const neighbors = ((pile[i - 1] ?? pile[i]) + (pile[i + 1] ?? pile[i])) / 2;
          smoothingBuffer[i] = pile[i] + (neighbors - pile[i]) * smoothing;
        }
        pile.set(smoothingBuffer);
      }

      if (pile.length > 0) {
        context!.fillStyle = "rgba(255,255,255,0.96)";
        context!.beginPath();
        context!.moveTo(0, height);
        for (let i = 0; i < pile.length; i++) {
          context!.lineTo(Math.min(width, i * PILE_RESOLUTION), height - pile[i]);
        }
        context!.lineTo(width, height);
        context!.closePath();
        context!.fill();
      }
      frame = requestAnimationFrame(draw);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 h-full w-full" />;
}
