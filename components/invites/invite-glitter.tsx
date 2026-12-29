"use client";

import { useEffect, useRef, type RefObject } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  twinkle: number;
  trail: boolean;
};

type InviteGlitterProps = {
  hostRef: RefObject<HTMLElement | null>;
  enabled: boolean;
  trail: boolean;
  color?: string;
};

function spawnAmbient(width: number, height: number): Particle {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.18,
    vy: -0.08 - Math.random() * 0.16,
    size: 0.7 + Math.random() * 1.6,
    alpha: 0.18 + Math.random() * 0.42,
    life: Math.random() * 180,
    maxLife: 160 + Math.random() * 180,
    twinkle: Math.random() * Math.PI * 2,
    trail: false,
  };
}

function spawnTrail(x: number, y: number): Particle {
  return {
    x,
    y,
    vx: (Math.random() - 0.5) * 0.7,
    vy: (Math.random() - 0.5) * 0.7 - 0.15,
    size: 0.8 + Math.random() * 1.8,
    alpha: 0.55 + Math.random() * 0.35,
    life: 0,
    maxLife: 28 + Math.random() * 18,
    twinkle: Math.random() * Math.PI * 2,
    trail: true,
  };
}

export default function InviteGlitter({
  hostRef,
  enabled,
  trail,
  color = "246, 226, 176",
}: InviteGlitterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || !enabled) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let running = true;
    const particles: Particle[] = [];
    const ambientCount = 22;

    const fillAmbient = () => {
      while (particles.filter((particle) => !particle.trail).length < ambientCount) {
        particles.push(spawnAmbient(width, height));
      }
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(host.scrollHeight || rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      fillAmbient();
    };

    const draw = () => {
      if (!running) return;
      if (document.hidden) {
        frame = window.requestAnimationFrame(draw);
        return;
      }

      context.clearRect(0, 0, width, height);
      fillAmbient();

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.life += 1;
        particle.twinkle += 0.08;
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (!particle.trail) {
          if (particle.y < -8) particle.y = height + 8;
          if (particle.x < -8) particle.x = width + 8;
          if (particle.x > width + 8) particle.x = -8;
          if (particle.life > particle.maxLife) {
            particles[index] = spawnAmbient(width, height);
            continue;
          }
        } else if (particle.life > particle.maxLife) {
          particles.splice(index, 1);
          continue;
        }

        const fade = particle.trail
          ? 1 - particle.life / particle.maxLife
          : 0.55 + Math.sin(particle.twinkle) * 0.45;
        context.beginPath();
        context.fillStyle = `rgba(${color}, ${Math.max(0, particle.alpha * fade)})`;
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      }

      frame = window.requestAnimationFrame(draw);
    };

    const addTrail = (event: PointerEvent) => {
      if (!trail || event.pointerType === "touch") return;
      const rect = host.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > width || y > height) return;
      particles.push(spawnTrail(x, y), spawnTrail(x, y));
      if (particles.length > 90) particles.splice(0, particles.length - 90);
    };

    const addBurst = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      const rect = host.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      for (let i = 0; i < 8; i += 1) particles.push(spawnTrail(x, y));
    };

    resize();
    fillAmbient();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    host.addEventListener("pointermove", addTrail, { passive: true });
    host.addEventListener("pointerdown", addBurst, { passive: true });
    frame = window.requestAnimationFrame(draw);

    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener("pointermove", addTrail);
      host.removeEventListener("pointerdown", addBurst);
    };
  }, [color, enabled, hostRef, trail]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute left-0 top-0 z-[45]"
      aria-hidden="true"
    />
  );
}
