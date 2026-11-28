"use client";

import { useEffect, useRef } from "react";
import styles from "./Hero.module.css";

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const video = videoRef.current;
    if (!hero || !video) return;

    const desktop = window.matchMedia("(min-width: 769px)");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    video.muted = true;

    let visible = true;
    let ticking = false;

    const update = () => {
      ticking = false;
      const canParallax = desktop.matches && !reduceMotion.matches;
      const y = canParallax
        ? Math.min(window.scrollY, hero.offsetHeight) * 0.15
        : 0;
      video.style.setProperty("--parallax-y", `${y}px`);
    };

    const onScroll = () => {
      if (!visible || ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    // Só toca e anima enquanto o Hero está na tela
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        video.play().catch((err) => {
          console.warn("Autoplay bloqueado pelo navegador:", err);
        });
      } else {
        video.pause();
      }
    });

    observer.observe(hero);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section ref={heroRef} className={`theme-dark ${styles.hero}`}>
      <video
        ref={videoRef}
        className={styles.bgVideo}
        autoPlay
        muted
        loop
        playsInline
        poster="/hero3.png"
      >
        <source src="/hero-bg.mp4" type="video/mp4" />
      </video>

      <div className={styles.overlay} />

      <div className={`container ${styles.heroContainer}`}>
        <div className={styles.content}>
          <h1 className={styles.title}>
            Um Abraço em <br />
            forma de <span className={styles.italic}>Sabor.</span>
          </h1>

          <p className={styles.description}>
            No Aruna, a cozinha tropical brasileira ganha vida em
            <br className={styles.brDesktop} />{" "}
            pratos que celebram a nossa terra, o mar e as pessoas.
          </p>

          <div className={styles.actions}>
            <a href="reserva" className="btn btn-terracota">
              Reserve sua mesa{" "}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="16px" width="16px" fill="currentColor">
                <path d="M14,18l-1.4-1.45L16.15,13H4V11H16.15L12.6,7.45L14,6l6,6l-6,6Z" />
              </svg>
            </a>
            <a href="menu" className="btn btn-outline">
              Ver Cardápio{" "}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="16px" width="16px" fill="currentColor">
                <path d="M14,18l-1.4-1.45L16.15,13H4V11H16.15L12.6,7.45L14,6l6,6l-6,6Z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}