"use client";

import { useEffect, useRef } from "react";

export default function FlowingLines() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let time = 0;
    let previous = 0;
    let width = 0;
    let height = 0;

    function draw(now: number) {
      if (previous) time += Math.min(now - previous, 64) / 1000;
      previous = now;
      ctx!.clearRect(0, 0, width, height);
      const { sin, cos, PI } = Math;
      const count = Math.min(86, Math.round(height / 12) + 20);
      const t = time * 0.64;

      // Vary the control points across the ribbon so the folds open and cross.
      for (let i = 0; i <= count; i++) {
        const u = i / count;
        const s = u - 0.5;
        const phase = t + u * 2.2;
        const weight = sin(PI * u);
        ctx!.strokeStyle = "rgba(18,18,18," + (0.075 + 0.43 * weight) + ")";
        ctx!.lineWidth = 0.55 + 0.35 * weight;
        ctx!.beginPath();
        ctx!.moveTo(-0.12 * width, height * (0.72 + 0.54 * s + 0.10 * sin(phase)));
        ctx!.bezierCurveTo(
          width * (0.22 + 0.10 * sin(phase)),
          height * (0.12 - 0.74 * s + 0.22 * cos(phase)),
          width * (0.42 + 0.13 * cos(phase)),
          height * (1.21 + 0.58 * s + 0.19 * sin(phase)),
          width * (0.71 + 0.12 * s + 0.05 * sin(t)),
          height * (0.51 + 0.36 * s + 0.13 * cos(phase))
        );
        ctx!.bezierCurveTo(
          width * (0.87 + 0.08 * sin(phase)),
          height * (0.06 - 0.49 * s + 0.12 * cos(phase)),
          width * (0.98 - 0.12 * s),
          height * (0.16 + 0.55 * s + 0.14 * sin(phase)),
          width * 1.16, height * (0.28 + 0.68 * s + 0.11 * cos(phase))
        );
        ctx!.stroke();
      }
      if (!motion.matches && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function refresh() {
      cancelAnimationFrame(frame);
      previous = 0;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      draw(performance.now());
    }

    const observer = new ResizeObserver(refresh);
    observer.observe(canvas);
    motion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" style={{
    position: "fixed", inset: 0, width: "100%", height: "100%", background: "#fafafa"
  }}/>;
}
