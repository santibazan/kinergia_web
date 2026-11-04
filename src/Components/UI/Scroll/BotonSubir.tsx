import { useCallback, useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import styles from "./BotonSubir.module.css";

// A partir de cuántos píxeles de scroll aparece el botón.
const UMBRAL_PX = 500;

export default function BotonSubir() {
  const [visible, setVisible] = useState(false);
  // Guardamos el último estado en un ref para no llamar a setState en
  // cada frame del scroll: solo cuando el booleano realmente cambia.
  const visibleRef = useRef(false);

  const actualizar = useCallback((y: number) => {
    const debeVerse = y > UMBRAL_PX;
    if (debeVerse !== visibleRef.current) {
      visibleRef.current = debeVerse;
      setVisible(debeVerse);
    }
  }, []);

  // Camino normal: Lenis nos avisa en cada frame.
  const lenis = useLenis((l) => actualizar(l.scroll));

  // Respaldo: si Lenis no está montado (por "reducir movimiento"),
  // escuchamos el scroll nativo.
  useEffect(() => {
    if (lenis) return;

    const alScrollear = () => actualizar(window.scrollY);
    alScrollear();
    window.addEventListener("scroll", alScrollear, { passive: true });
    return () => window.removeEventListener("scroll", alScrollear);
  }, [lenis, actualizar]);

  const subir = () => {
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <button
      type="button"
      onClick={subir}
      className={`${styles.boton} ${visible ? styles.visible : ""}`}
      aria-label="Volver arriba"
      // Fuera de la vista no debe ser alcanzable con el teclado
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="12" y1="19" x2="12" y2="5" />
        <polyline points="5 12 12 5 19 12" />
      </svg>
    </button>
  );
}