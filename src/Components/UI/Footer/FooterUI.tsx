import { Link } from "react-router";
import styles from "./Footer.module.css";
import logo from "../../../images/logo.png"

const currentYear = new Date().getFullYear();

const FooterUI: React.FC = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>

        {/* Columna 1 — Marca */}
        <div className={styles.brand}>
          <img
            src={logo}
            alt="Kinergia"
            className={styles.logo}
          />
          <p className={styles.tagline}>
            Soluciones eficientes para un futuro sustentable.
          </p>
        </div>

        {/* Columna 2 — Navegación */}
        <div className={styles.column}>
          <h4 className={styles.columnTitle}>Navegación</h4>
          <ul className={styles.linkList}>
            <li><Link to="/" className={styles.link}>Inicio</Link></li>
            <li><Link to="/calculadoras" className={styles.link}>Calculadoras</Link></li>
            <li><Link to="/productos" className={styles.link}>Productos</Link></li>
            <li><Link to="/contacto" className={styles.link}>Contacto</Link></li>
          </ul>
        </div>

        {/* Columna 3 — Servicios */}
        <div className={styles.column}>
          <h4 className={styles.columnTitle}>Servicios</h4>
          <ul className={styles.linkList}>
            <li><span className={styles.listItem}>Diagnóstico energético</span></li>
            <li><span className={styles.listItem}>Optimización de instalaciones</span></li>
            <li><span className={styles.listItem}>Soluciones solares</span></li>
            <li><span className={styles.listItem}>Huella de carbono</span></li>
          </ul>
        </div>

        {/* Columna 4 — Contacto */}
        <div className={styles.column}>
          <h4 className={styles.columnTitle}>Contacto</h4>
          <ul className={styles.linkList}>
            <li>
              <a href="mailto:contacto@kinergiasas.com" className={styles.link}>
                contacto@kinergiasas.com
              </a>
            </li>
            <li>
              <a href="tel:+5491126314831" className={styles.link}>
                +54 11 2631-4831
              </a>
            </li>
          </ul>
        </div>

      </div>

      {/* Barra inferior */}
      <div className={styles.bottom}>
        <p className={styles.copyright}>
          © {currentYear} Kinergia. Todos los derechos reservados.{" "}
          <Link to="/politica-privacidad" className={styles.link}>
            Política de privacidad
          </Link>
          . Desarrollado por{" "}
          <a
            href="https://www.linkedin.com/in/santiago-bazan-373795275/"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.owner}
          >
            Santiago Bazán
          </a>
          .
        </p>
      </div>
    </footer>
  );
};

export default FooterUI;
