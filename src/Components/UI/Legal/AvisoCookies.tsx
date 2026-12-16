import { useEffect, useState } from "react";
import { Link } from "react-router";
import styles from "./AvisoCookies.module.css";

const CLAVE = "kinergia_aviso_cookies";

export default function AvisoCookies() {
  // Se decide en el primer render, no en un efecto: así el aviso no
  // aparece un instante después de cargar la página.
  const [visible, setVisible] = useState(() => {
    try {
      return localStorage.getItem(CLAVE) !== "ok";
    } catch {
      // localStorage bloqueado (modo privado, cookies restringidas).
      // Mostramos el aviso igual: informar es el punto. La contra es que
      // reaparece en cada visita, y eso es preferible a no avisar nunca.
      return true;
    }
  });

  // Mientras el aviso está en pantalla, marcamos el body para que el botón
  // de "volver arriba" se corra y no quede tapado.
  useEffect(() => {
    if (visible) document.body.setAttribute("data-aviso-cookies", "1");
    else document.body.removeAttribute("data-aviso-cookies");
    return () => document.body.removeAttribute("data-aviso-cookies");
  }, [visible]);

  const aceptar = () => {
    try {
      localStorage.setItem(CLAVE, "ok");
    } catch {
      /* si no se puede guardar, al menos se cierra en esta visita */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className={styles.aviso} role="region" aria-label="Aviso de cookies">
      <p className={styles.texto}>
        Usamos cookies propias y de Meta para entender cómo se usa el sitio y
        medir la efectividad de nuestros anuncios.{" "}
        <Link to="/politica-privacidad" className={styles.enlace}>
          Leé cómo tratamos tus datos
        </Link>
        .
      </p>
      <button type="button" onClick={aceptar} className={styles.boton}>
        Entendido
      </button>
    </div>
  );
}
