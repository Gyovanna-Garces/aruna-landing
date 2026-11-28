"use client";

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Image from "next/image";
import styles from "./Contato.module.css";

const ADDRESS = "Rua Santa Clara, 36, Rio de Janeiro - RJ";
const MAP_SRC = `https://www.google.com/maps?q=${encodeURIComponent(ADDRESS)}&output=embed`;
const INSTAGRAM_USER = "arunacozinha";

/* Foto do salão: troque aqui se quiser outra */
const PHOTO = { src: "/Estrutura/interno_2.svg", alt: "Salão do restaurante Aruna" };

/* Faixas decorativas das bordas (cores do Figma, de cima para baixo) */
const tileClass = {
  green: styles.tileGreen,
  pink: styles.tilePink,
  terracota: styles.tileTerracota,
  gold: styles.tileGold,
};
const TILES_LEFT = ["green", "pink", "green", "gold"] as const;
const TILES_RIGHT = ["green", "pink", "terracota", "gold"] as const;

type Status = "idle" | "sending" | "success" | "error";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

function Tiles({ side }: { side: "left" | "right" }) {
  const colors = side === "left" ? TILES_LEFT : TILES_RIGHT;
  return (
    <div
      className={`${styles.tiles} ${side === "left" ? styles.tilesLeft : styles.tilesRight}`}
      aria-hidden="true"
    >
      {colors.map((color, index) => (
        <span key={index} className={`${styles.tile} ${tileClass[color]}`} />
      ))}
    </div>
  );
}

export function Contato() {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget; // guarda antes do await
    const data = new FormData(form);

    setStatus("sending");

    try {
      const response = await fetch("/api/contato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
        }),
      });

      if (!response.ok) throw new Error("Falha ao enviar");

      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contato" className={`section-padding ${styles.contato}`}>
      <div className="container">
        <div className={`theme-dark ${styles.card}`}>

          {/* Faixas decorativas nas bordas */}
          <Tiles side="left" />
          <Tiles side="right" />

          {/* PARTE DE CIMA: texto + formulário */}
          <div className={styles.top}>
            <div className={styles.info}>
              <div className={styles.eyebrow}>
                <span>Contato</span>
                <span className={styles.eyebrowLine} />
              </div>

              <h2 className={styles.title}>Vamos nos conectar?</h2>

              <p className={styles.lead}>
                Será um prazer receber você no Aruna. Tire suas dúvidas, faça sua
                reserva ou nos envie uma mensagem.
              </p>

              <ul className={styles.infoList}>
                <li>
                  <Icon>
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </Icon>
                  <span>
                    Rua Santa Clara, 36
                    <br />
                    Rio de Janeiro - RJ
                  </span>
                </li>
                <li>
                  <Icon>
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </Icon>
                  <span>
                    Segunda a Domingo
                    <br />
                    12h às 23h
                  </span>
                </li>
                <li>
                  <Icon>
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </Icon>
                  <a
                    href={`https://www.instagram.com/${INSTAGRAM_USER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    @{INSTAGRAM_USER}
                  </a>
                </li>
              </ul>
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="contact-name">
                  Nome
                </label>
                <input
                  className={styles.input}
                  id="contact-name"
                  name="name"
                  type="text"
                  placeholder="Nome"
                  autoComplete="name"
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="contact-email">
                  Email*
                </label>
                <input
                  className={styles.input}
                  id="contact-email"
                  name="email"
                  type="email"
                  placeholder="Email"
                  autoComplete="email"
                  required
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="contact-message">
                  Mensagem*
                </label>
                <textarea
                  className={`${styles.input} ${styles.textarea}`}
                  id="contact-message"
                  name="message"
                  placeholder="Mensagem"
                  required
                />
              </div>

              <button
                className={`btn btn-verde ${styles.submit}`}
                type="submit"
                disabled={status === "sending"}
              >
                {status === "sending" ? "Enviando..." : "Enviar Mensagem"}
              </button>

              <div aria-live="polite">
                {status === "success" && (
                  <p className={styles.status}>
                    Mensagem enviada! Em breve entraremos em contato.
                  </p>
                )}
                {status === "error" && (
                  <p className={`${styles.status} ${styles.statusError}`}>
                    Não foi possível enviar agora. Tente novamente em instantes.
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* FOTO + MAPA */}
          <div className={styles.gallery}>
            <div className={styles.photo}>
              <Image
                src={PHOTO.src}
                alt={PHOTO.alt}
                fill
                sizes="(max-width: 900px) 92vw, 880px"
                className={styles.photoImage}
              />
            </div>

            <div className={styles.map}>
              <iframe
                title={`Mapa: ${ADDRESS}`}
                src={MAP_SRC}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>

          {/* RODAPÉ DO CARD */}
          <div className={styles.footer}>
            <span className={styles.footerLine} />
            <span>Aruna · Gastronomia</span>
          </div>

          <span className={styles.ornament} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}