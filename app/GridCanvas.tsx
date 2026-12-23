"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

interface Wave extends Point {
  start: number;
}

const TRACE_COUNT = 8;
const MAX_WAVES = 5;
const WAVE_DURATION = 1.6;
const WAVE_SPEED = 7;

export default function GridCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ctx = context;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let step = 0;
    let originX = 0;
    let originY = 0;
    let time = 0;
    let lastTimestamp = 0;
    let frame = 0;
    let pointer: Point | null = null;
    const waves: Wave[] = [];

    function drawGridLines() {
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#00000017";
      ctx.beginPath();
      for (let x = originX; x < width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = originY; y < height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
    }

    // Draw traveling traces in local coordinates along horizontal and vertical rails.
    function drawTraces() {
      for (let i = 0; i < TRACE_COUNT; i++) {
        const vertical = i % 2 === 1;
        const length = vertical ? height : width;
        const across = vertical ? width : height;
        const origin = vertical ? originX : originY;
        const rail = origin + step * Math.round((across * ((i * 0.381966 + 0.16) % 1) - origin) / step);
        const trail = step * 2.7;
        const span = length + trail * 2;
        const head = ((time * step * (1.6 + i * 0.15) + span * (0.3 + i * 0.618)) % span) - trail;

        ctx.save();
        if (vertical) ctx.transform(0, 1, 1, 0, 0, 0);
        if (i % 4 >= 2) {
          ctx.translate(length, 0);
          ctx.scale(-1, 1);
        }
        ctx.translate(head, rail);

        const fade = ctx.createLinearGradient(-trail, 0, 0, 0);
        fade.addColorStop(0, "#00000000");
        fade.addColorStop(1, "#000000b0");
        ctx.fillStyle = fade;
        ctx.fillRect(-trail, -0.8, trail, 1.6);

        ctx.shadowColor = "#0009";
        ctx.shadowBlur = 9;
        ctx.fillStyle = "#222";
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(0, 0, 1.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function drawIntersections() {
      while (waves.length && time - waves[0].start > WAVE_DURATION) {
        waves.shift();
      }

      for (let x = originX; x < width; x += step) {
        for (let y = originY; y < height; y += step) {
          let power = pointer
            ? 0.55 * Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / (step * 1.05))
            : 0;

          for (const wave of waves) {
            const age = time - wave.start;
            const distance = Math.hypot(x - wave.x, y - wave.y) / step;
            power = Math.max(
              power,
              (1 - age / WAVE_DURATION) * Math.max(0, 1 - Math.abs(distance - age * WAVE_SPEED))
            );
          }

          if (power > 0) {
            ctx.fillStyle = `rgba(0,0,0,${power * 0.09})`;
            ctx.fillRect(x, y, step, step);
          }

          const size = 2 + power * 7;
          ctx.fillStyle = `rgba(0,0,0,${0.2 + 0.8 * power})`;
          ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
    }

    function draw(now: number) {
      if (lastTimestamp && !motion.matches) {
        time += Math.min(64, now - lastTimestamp) / 1000;
      }
      lastTimestamp = now;
      ctx.clearRect(0, 0, width, height);

      drawGridLines();
      drawTraces();
      drawIntersections();

      if (!motion.matches && !document.hidden) {
        frame = requestAnimationFrame(draw);
      }
    }

    function refresh() {
      cancelAnimationFrame(frame);
      lastTimestamp = 0;
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      const scale = Math.min(devicePixelRatio, 2);
      canvas!.width = Math.round(width * scale);
      canvas!.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      step = Math.round(Math.max(42, Math.min(84, width / 19)));
      originX = (Math.floor(width / 2) % step) + 0.5;
      originY = (Math.floor(height / 2) % step) + 0.5;
      draw(performance.now());
    }

    function handleMove(event: PointerEvent) {
      pointer = { x: event.clientX, y: event.clientY };
      if (motion.matches) draw(performance.now());
    }

    function handleDown(event: PointerEvent) {
      handleMove(event);
      if (!motion.matches && pointer) {
        waves.push({ ...pointer, start: time });
        if (waves.length > MAX_WAVES) waves.shift();
      }
    }

    function handleLeave() {
      pointer = null;
      if (motion.matches) draw(performance.now());
    }

    const observer = new ResizeObserver(refresh);
    observer.observe(canvas);
    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerdown", handleDown);
    canvas.addEventListener("pointerleave", handleLeave);
    motion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerdown", handleDown);
      canvas.removeEventListener("pointerleave", handleLeave);
      motion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        background: "#fafafa",
        touchAction: "pan-y pinch-zoom",
      }}
    />
  );
}
