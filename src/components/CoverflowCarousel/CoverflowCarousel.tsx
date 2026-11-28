"use client";

import { useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import styles from "./CoverflowCarousel.module.css";

interface CarouselItem {
  src: string;
  alt: string;
}

/* Medidas do Figma, relativas ao item central (380x460).
   Índice = distância do centro: 0 = central, 1 = vizinhos, 2 = seguintes... */
const SCALES = [1, 0.926, 0.835, 0.76, 0.7, 0.66]; // 351.91/380 e 317.22/380
const OPACITIES = [1, 0.8, 0.6, 0.45, 0.3, 0.2];
const GAP_RATIO = 32 / 380; // espaço entre as bordas, medido no print do Figma

/** Valor da tabela na posição fracionária `a` (interpola; mantém o último valor depois do fim). */
function sample(table: number[], a: number) {
  const last = table.length - 1;
  if (a >= last) return table[last];
  const k = Math.floor(a);
  return table[k] + (table[k + 1] - table[k]) * (a - k);
}

/** Deslocamento em px do centro do item a `a` posições do centro (extrapola depois do fim). */
function positionX(xs: number[], a: number) {
  const last = xs.length - 1;
  if (a >= last) return xs[last] + (a - last) * (xs[last] - xs[last - 1]);
  const k = Math.floor(a);
  return xs[k] + (xs[k + 1] - xs[k]) * (a - k);
}

export function CoverflowCarousel({ items }: { items: CarouselItem[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const displayItems =
    items.length < 6 ? [...items, ...items, ...items] : items;
  const N = displayItems.length;

  const state = useRef({
    offset: 0,
    isDragging: false,
    startX: 0,
    startOffset: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    isMoved: false,
    stride: 0, // px entre o central e o 1º vizinho (unidade do arrasto)
    xs: [0] as number[], // posição (px) de cada degrau em relação ao centro
  });

  const animFrame = useRef<number | null>(null);

  // Lê o tamanho real do item (definido no CSS) e recalcula as posições
  const updateDimensions = useCallback(() => {
    const first = itemRefs.current[0];
    if (!first) return;

    const s = state.current;
    const W = first.offsetWidth;
    const gap = W * GAP_RATIO;

    const xs = [0];
    for (let k = 1; k < SCALES.length; k++) {
      xs.push(xs[k - 1] + (W * SCALES[k - 1]) / 2 + gap + (W * SCALES[k]) / 2);
    }

    const oldStride = s.stride;
    s.xs = xs;
    s.stride = xs[1];

    // No resize, mantém o mesmo item centralizado
    if (oldStride) s.offset = (s.offset / oldStride) * s.stride;
  }, []);

  const render = useCallback(() => {
    const { stride, offset, xs } = state.current;
    if (!stride) return;

    const total = N * stride;
    const half = total / 2;

    itemRefs.current.forEach((el, i) => {
      if (!el) return;

      const raw = i * stride + offset;
      let dist = ((raw % total) + total) % total;
      if (dist >= half) dist -= total;

      const p = dist / stride; // posição em "itens" a partir do centro
      const a = Math.abs(p);

      const x = Math.sign(p) * positionX(xs, a);
      const scale = sample(SCALES, a);
      const opacity = sample(OPACITIES, a);

      el.style.transform = `translate3d(${x}px, -50%, 0) scale(${scale})`;
      el.style.opacity = `${opacity}`;
      el.style.zIndex = `${Math.max(0, Math.round(100 - a * 20))}`;
    });
  }, [N]);

  const tick = useCallback(() => {
    const s = state.current;

    if (!s.isDragging) {
      if (Math.abs(s.velocity) > 0.1) {
        s.offset += s.velocity;
        s.velocity *= 0.92;
      } else {
        s.velocity = 0;
        const nearestIndex = Math.round(-s.offset / s.stride);
        const snapTarget = -nearestIndex * s.stride;
        s.offset += (snapTarget - s.offset) * 0.14;
      }
    }

    render();
    animFrame.current = requestAnimationFrame(tick);
  }, [render]);

  useEffect(() => {
    updateDimensions();

    const s = state.current;
    s.offset = -Math.floor(N / 2) * s.stride;

    animFrame.current = requestAnimationFrame(tick);
    window.addEventListener("resize", updateDimensions);

    return () => {
      if (animFrame.current) cancelAnimationFrame(animFrame.current);
      window.removeEventListener("resize", updateDimensions);
    };
  }, [N, tick, updateDimensions]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const s = state.current;
    if (e.key === "ArrowRight") {
      s.offset -= s.stride;
      s.velocity = 0;
    } else if (e.key === "ArrowLeft") {
      s.offset += s.stride;
      s.velocity = 0;
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;

    const s = state.current;
    s.isDragging = true;
    s.startX = e.clientX;
    s.startOffset = s.offset;
    s.lastX = e.clientX;
    s.lastTime = performance.now();
    s.velocity = 0;
    s.isMoved = false;

    containerRef.current?.classList.add(styles.isDragging);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.isDragging) return;

    const now = performance.now();
    const dt = now - s.lastTime;
    const dx = e.clientX - s.startX;

    if (Math.abs(dx) > 5) s.isMoved = true;

    s.offset = s.startOffset + dx;

    if (dt > 0) {
      const stepDx = e.clientX - s.lastX;
      s.velocity = (stepDx / dt) * 16;
      s.lastX = e.clientX;
      s.lastTime = now;
    }
  };

  const handlePointerUp = () => {
    state.current.isDragging = false;
    containerRef.current?.classList.remove(styles.isDragging);
  };

  const handleWheel = (e: React.WheelEvent) => {
    const s = state.current;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    s.offset -= delta * 0.7;
    s.velocity = -delta * 0.15;
  };

  const handleItemClick = (index: number) => {
    const s = state.current;
    if (s.isMoved) return;

    const total = N * s.stride;
    const half = total / 2;

    const raw = index * s.stride + s.offset;
    let dist = ((raw % total) + total) % total;
    if (dist >= half) dist -= total;

    s.offset -= dist;
    s.velocity = 0;
  };

  return (
    <div
      ref={containerRef}
      className={styles.container}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
    >
      {displayItems.map((item, i) => (
        <div
          key={i}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          className={styles.item}
          onClick={() => handleItemClick(i)}
        >
          <Image
            src={item.src}
            alt={item.alt}
            fill
            sizes="(max-width: 613px) 62vw, 380px"
            draggable={false}
            priority={i < 5}
          />
        </div>
      ))}
    </div>
  );
}