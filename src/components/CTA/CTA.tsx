import styles from "./CTA.module.css";

export function CTA() {
  return (
    <section className={styles.cta}>
      {/* theme-dark (global): fundo petróleo, texto areia, tag amarelo-sol */}
      <div className={`theme-dark ${styles.CTAContainer}`}>
        <div className={styles.content}>
          <span className={styles.eyebrow}>Bom apetite!</span>

          <h2>Sua mesa está esperando por você.</h2>

          <p>Faça sua reserva e venha viver essa experiência de perto.</p>
        </div>

        <div className={styles.reservationOptions}>
          <label className={styles.field}>
            <span>Data</span>
            <input type="date" />
          </label>

          <label className={styles.field}>
            <span>Horário</span>
            <select defaultValue="">
              <option value="" disabled>
                Escolha
              </option>
              <option value="12:00">12:00</option>
              <option value="13:00">13:00</option>
              <option value="19:00">19:00</option>
              <option value="20:00">20:00</option>
              <option value="21:00">21:00</option>
            </select>
          </label>

          <label className={styles.field}>
            <span>Pessoas</span>
            <select defaultValue="">
              <option value="" disabled>
                Escolha
              </option>
              <option value="2">2 pessoas</option>
              <option value="3">3 pessoas</option>
              <option value="4">4 pessoas</option>
              <option value="5">5 pessoas</option>
              <option value="6">6 pessoas</option>
            </select>
          </label>
        </div>

        <a href="reserva" className={`btn btn-terracota ${styles.reserve}`}>
          Reserve sua mesa 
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
