"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Experience.module.css";
import arrow_right from '@/public/arrow_right.svg';

import { CoverflowCarousel } from "../CoverflowCarousel/CoverflowCarousel";

const experiencePhotos = [
  { src: "/Estrutura/embalagem_1.svg", alt: "Embalagem Aruna" },
  { src: "/bebidas/Bebidas.jpg", alt: "Bebida" },
  { src: "/Estrutura/Interno_1.jpg", alt: "Detalhe da mesa" },
  { src: "/Estrutura/deck_1.svg", alt: "Deck Aruna" },
  { src: "/Estrutura/uniforme_1.svg", alt: "Uniforme Aruna" },
  { src: "/Estrutura/fachada_1.svg", alt: "Fachada Aruna" },
  { src: "/Estrutura/embalagem_2.svg", alt: "Embalagem Aruna" },
  { src: "/Estrutura/interno_2.svg", alt: "Ambiente do Aruna" },
  { src: "/pratos/Prato principal/Lombo_1.png", alt: "Prato Pincipal" },
  { src: "/bebidas/Bebida_1.jpg", alt: "Bebida" },
  { src: "/pratos/Massa/Ravioli_2.jpg", alt: "Massa" },
];

export function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.2,
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="restaurante"
      className={`${styles.experience} ${
        isVisible ? styles.isVisible : ""
      }`}
    >
     <div className="container">
      <div className={styles.header}>
        <div className={styles.eyebrow}>
          <span>Experiência</span>
          <span className={styles.line} />
        </div>

        <h2 className={styles.title}>
          Mais que uma refeição,
          <br />
          uma vivência.
        </h2>

        <p className={styles.text}>
          Do ambiente acolhedor à apresentação
          <br />
          de cada prato, tudo no Aruna é pensado
          <br />
          para despertar os sentidos e criar memórias
          <br />
          especiais.
        </p>
      </div>
    </div>
      <CoverflowCarousel items={experiencePhotos} />
      <div className={styles.actions}>
          <a className={`btn ${styles.btnSecondary}`}> Ver Galeria 
           <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            height="16px" width="16px" fill="currentColor">
            <path d="M14,18l-1.4-1.45L16.15,13H4V11H16.15L12.6,7.45L14,6l6,6l-6,6Z"/>
          </svg>
          </a>
        </div>
    </section>
  );
}