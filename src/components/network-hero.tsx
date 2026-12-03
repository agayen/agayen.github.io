"use client";

import * as React from "react";

type Node = { x: number; y: number; vx: number; vy: number; r: number; label?: string };

const LABELS = ["Tron", "TON", "Ethereum", "Solana", "Bitcoin", "Spark", "H100 · 01", "H100 · 02", "KubeVirt", "Holepunch"];

export function NetworkHero() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let nodes: Node[] = [];
    const mouse = { x: -9999, y: -9999 };
    let raf = 0;

    const seed = () => {
      const count = Math.round(Math.min(70, (w * h) / 18000));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.4 + 0.8,
        label: i < 6 ? LABELS[i] : undefined,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const link = 150;

      for (const n of nodes) {
        if (!reduce) {
          const dx = n.x - mouse.x;
          const dy = n.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 22000 && d2 > 0) {
            const f = (22000 - d2) / 22000;
            n.vx += (dx / Math.sqrt(d2)) * f * 0.06;
            n.vy += (dy / Math.sqrt(d2)) * f * 0.06;
          }
          n.vx *= 0.985;
          n.vy *= 0.985;
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < link) {
            ctx.strokeStyle = `rgba(124,255,178,${(1 - d / link) * 0.14})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        const near = Math.hypot(n.x - mouse.x, n.y - mouse.y) < 140;
        ctx.fillStyle = n.label ? "#7cffb2" : "rgba(232,241,236,0.7)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.label ? n.r + 1.6 : near ? n.r + 1 : n.r, 0, Math.PI * 2);
        ctx.fill();
        // Labels are decorative and would sit on top of the text on narrow screens, so only draw them on wider ones.
        if (n.label && n.y < h - 110 && w > 640) {
          ctx.font = "10px ui-monospace, Menlo, Consolas, monospace";
          ctx.fillStyle = "rgba(232,241,236,0.32)";
          ctx.fillText(`[${n.label}]`, n.x + 9, n.y + 4);
        }
      }

      if (!reduce) raf = requestAnimationFrame(draw);
    };

    // Track the pointer across the whole window, since the canvas is a
    // fixed background that does not receive mouse events itself.
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
