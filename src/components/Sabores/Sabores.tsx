"use client";

/*Bloco 1: Importações*/

import Image from "next/image";
import { useEffect, useRef, useState } from "react"; 
import type { CSSProperties } from "react";
import { pratos } from "./pratos";
import styles from "./Sabores.module.css";

/* Ajustes finos do scroll da galeria */
const GESTURE_GAP = 120; // ms sem "wheel" = o gesto anterior terminou
const LOCK_MS = 900;     // trava durante a animação de troca de prato
const SETTLE_MS = 140;   // espera depois de parar de rolar para encaixar
const SNAP_THRESHOLD = 0.08;

/*Bloco 2: Declaração do Componente, Referências e Estado*/

export default function Sabores() {
  const openingRef = useRef<HTMLElement>(null);
  const dishesSectionRef = useRef<HTMLElement>(null);
  const dishesStageRef = useRef<HTMLDivElement>(null);
  const dishesTrackRef = useRef<HTMLDivElement>(null);
  const [activeDish, setActiveDish] = useState(0);

/*Bloco 3: Configuração do useEffect e Função Clamp*/

  useEffect(() => {
    const opening = openingRef.current;
    if (!opening) return;
    let frameId: number | null = null;
    const clamp = (value: number, min: number,max: number) => {
      return Math.min(Math.max(value, min), max);
    };

/*Bloco 4: O Coração da Animação (Cálculo de Progresso)*/

    const updateProgress = () => {
      frameId = null;
      const rect = opening.getBoundingClientRect();
      const scrollableDistance = opening.offsetHeight - window.innerHeight;

      if (scrollableDistance <= 0) {return;}

      const progress = clamp(-rect.top / scrollableDistance, 0,1);
      /*A imagem ocupa os primeiros 55% do movimento da abertura. */
      const imageProgress = clamp(progress / 0.55, 0, 1);
      /* O texto entra nos últimos 45%.*/
      const textProgress = clamp((progress - 0.55) / 0.45, 0, 1);
      /*O título aparece junto com a imagem.*/
      const titleProgress = clamp(progress / 0.45, 0, 1);

      opening.style.setProperty("--progress", progress.toString());
      opening.style.setProperty("--image-progress", imageProgress.toString());
      opening.style.setProperty("--text-progress", textProgress.toString());
      opening.style.setProperty("--title-progress", titleProgress.toString());
    };

/*Bloco 5: Otimização de Performance*/

    const requestUpdate = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(updateProgress);
    };

/*Bloco 6: Ouvintes de Eventos (Event Listeners) e Limpeza*/

    updateProgress();

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  /*
   * =========================================================
   * GALERIA DE PRATOS: um scroll = um prato
   * =========================================================
   */

/*Bloco 7: Preparação e medidas*/

  useEffect(() => {
    const section = dishesSectionRef.current;
    const stage = dishesStageRef.current;
    const track = dishesTrackRef.current;
    if (!section || !stage || !track) return;

    const last = pratos.length - 1;

    let frameId: number | null = null;
    let settleTimer: number | undefined;
    let lockUntil = 0;           // até quando a troca de prato está "travada"
    let lastWheel = 0;           // instante do último evento de wheel
    let gestureFromOutside = false; // o gesto começou fora da área fixa?
    let gestureHandled = false;     // este gesto já trocou de prato?
    let anchor = 0;

    const clamp = (value: number, min: number, max: number) =>
      Math.min(Math.max(value, min), max);

    /* offset = quanto já rolamos dentro da seção; unit = altura de um prato */
    const measure = () => {
      const unit = stage.offsetHeight;
      const rect = section.getBoundingClientRect();
      const offset = -rect.top;
      const pinned = offset >= -1 && offset <= last * unit + 1;
      const current = clamp(Math.round(offset / unit), 0, last);
      return { unit, rect, offset, pinned, current };
    };

/*Bloco 8: Ir para um prato (rolagem suave até o ponto de encaixe)*/

    const goTo = (index: number) => {
      const { unit, rect } = measure();
      const target = clamp(index, 0, last);
      anchor = target;
      lockUntil = performance.now() + LOCK_MS;
      window.scrollTo({
        top: window.scrollY + rect.top + target * unit,
        behavior: "smooth",
  });
};

/*Bloco 9: Encaixe quando o scroll para (teclado, barra de rolagem, touch)*/

    const settle = () => {
  if (performance.now() < lockUntil) return;
  const { unit, rect, offset } = measure();
  if (offset <= 0 || offset >= last * unit) return; // fora da faixa ou já nas pontas

  const progress = offset / unit;
  const diff = progress - anchor;

  let target = anchor;
  if (Math.abs(diff) >= 1.5) {
    target = Math.round(progress); // arrastou a barra de rolagem: vai ao mais próximo
  } else if (Math.abs(diff) > SNAP_THRESHOLD) {
    target = anchor + Math.sign(diff); // um prato por gesto
  }
  target = clamp(target, 0, last);

  anchor = target;
  lockUntil = performance.now() + LOCK_MS;

  const targetY = window.scrollY + rect.top + target * unit;
  if (Math.abs(targetY - window.scrollY) > 2) {
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }
};

/*Bloco 10: Mover a trilha e atualizar o contador*/

    const update = () => {
      frameId = null;
      const { unit, offset } = measure();
      const progress = clamp(offset / unit, 0, last); // em "pratos", ex.: 1.35

      track.style.transform = `translate3d(0, ${-progress * unit}px, 0)`;

      // fora da faixa fixa, o "descanso" é a ponta
      if (offset <= 0) anchor = 0;
      else if (offset >= last * unit) anchor = last;

      const next = Math.round(progress);
      setActiveDish((previous) => (previous === next ? previous : next));

      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, SETTLE_MS);
};

    const requestUpdate = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(update);
    };

/*Bloco 11: Roda do mouse / trackpad (um gesto = um prato)*/

    const onWheel = (event: WheelEvent) => {
      const now = performance.now();
      const newGesture = now - lastWheel > GESTURE_GAP;
      lastWheel = now;

      const { pinned, current } = measure();

      if (newGesture) {
        gestureFromOutside = !pinned;
        gestureHandled = false;
      }

      if (!pinned) return; // fora da área fixa: scroll normal da página

      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const dir = Math.sign(event.deltaY);
      if (!dir) return;

      // troca em andamento: segura o resto do gesto
      if (now < lockUntil) {
        event.preventDefault();
        return;
      }

      // chegou com o embalo de fora: para no prato da ponta em vez de passar direto
      if (gestureFromOutside) {
        event.preventDefault();
        if (!gestureHandled) {
          gestureHandled = true;
          goTo(current);
        }
        return;
      }

      // nas pontas, deixa a página seguir para o bloco anterior/seguinte
      const atEdge = (dir > 0 && current >= last) || (dir < 0 && current <= 0);
      if (atEdge) return;

      event.preventDefault();
      if (gestureHandled) return; // um passo por gesto
      gestureHandled = true;
      goTo(current + dir);
    };

/*Bloco 12: Teclado*/

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;

      let dir = 0;
      if (event.key === "ArrowDown" || event.key === "PageDown") dir = 1;
      else if (event.key === "ArrowUp" || event.key === "PageUp") dir = -1;
      else if (event.key === " ") dir = event.shiftKey ? -1 : 1;
      if (!dir) return;

      const { pinned, current } = measure();
      if (!pinned) return;

      if (performance.now() < lockUntil) {
        event.preventDefault();
        return;
      }
      if ((dir > 0 && current >= last) || (dir < 0 && current <= 0)) return;

      event.preventDefault();
      goTo(current + dir);
    };

/*Bloco 13: Eventos e limpeza*/

    update();

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("keydown", onKeyDown);
    // passive: false é obrigatório para poder usar preventDefault no wheel
    section.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      window.removeEventListener("keydown", onKeyDown);
      section.removeEventListener("wheel", onWheel);
      window.clearTimeout(settleTimer);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

/*Bloco 14: O Contêiner Principal e a Seção de Sabores*/

  return (
    <section id="sabor" className={styles.sabores} aria-label="Sabores do Aruna">
      {/* PRIMEIRA PARTE */}
      <section ref={openingRef} className={styles.opening}>
        <div className = {styles.openingSticky}>

{/*Bloco 15: A Imagem de Fundo e os Textos de Abertura*/}
          <div className = {styles.imageWrapper}>
            <Image src="/sabores_img.svg" alt="Sabores e gastronomia do Aruna"
             fill priority sizes="100vw" className={styles.image}
            />
          </div>

          <div className={styles.overlay}/>

          <h2 className={styles.title}>
            Sabores que nascem <br /> entre o mar e o Brasil.
          </h2>

          <div className={ styles.fluidText} >
            <div className={styles.description}>
              <span className={styles.descriptionLine}/>
              <div className={styles.descriptionContent} >
                <span className={styles.eyebrow}> SABORES </span>
                <p>
                  Ingredientes brasileiros,técnicas cuidadosas e a inspiração das águas que cercam o Aruna.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

{/*Bloco 16: Galeria de pratos (palco fixo + trilha vertical)*/}
      <div className={styles.content}>
        <section
          ref={dishesSectionRef}
          className={styles.dishesSection}
          style={{ height: `calc(${pratos.length} * 100svh)` }}
          aria-label="Pratos do Aruna"
        >
          <div ref={dishesStageRef} className={styles.dishesStage}>

            {/* FIXO: aba SABORES + contador (mesmo container) */}
            <div className={styles.dishesHeader}>
              <div className="container">
                <div className={styles.dishesHeaderInner}>
                  <span className={styles.dishesTab}>SABORES</span>
                  <span className={styles.dishesCounter} aria-live="polite">
                    {String(activeDish + 1).padStart(2, "0")}/
                    {String(pratos.length).padStart(2, "0")}
                  </span>
                </div>
              </div>
            </div>

            {/* TRILHA: um prato por tela */}
            <div ref={dishesTrackRef} className={styles.dishesTrack}>
              {pratos.map((prato) => (
                <article key={prato.nome} className={styles.dish}>
                  <div className={`container ${styles.dishInner}`}>

                    <span className={styles.dishCategory}>{prato.categoria}</span>

                    <div className={styles.dishMain}>
                      {/* ESQUERDA */}
                      <div className={styles.dishLeft}>
                        <span className={styles.dishLabel}>O PRATO</span>
                        <h3>{prato.nome}</h3>
                      </div>

                      {/* CENTRO */}
                      <div className={styles.dishImageWrapper}>
                        <Image
                          src={prato.imagem}
                          alt={prato.nome}
                          fill
                          sizes="(max-width: 768px) 60vw, 26vw"
                          className={styles.dishImage}
                        />
                      </div>

                      {/* DIREITA */}
                      <div className={styles.dishRight}>
                        <span className={styles.dishLabel}>SABORES</span>
                        <p>{prato.descricao}</p>
                      </div>
                    </div>

                    {/* SAZONALIDADE */}
                    <div className={styles.dishSeason}>
                      <span className={styles.dishSeasonLabel}>SAZONALIDADE</span>
                      <span>{prato.sazonalidade}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* FIXO: linha inferior (aparece em todos os pratos) */}
            <div className={styles.dishesBottomLine}>
              <span>ARUNA · SABORES DO BRASIL</span>
              <span>SCROLL PARA EXPLORAR</span>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}