import { useEffect } from "react";
import { useLocation } from "react-router";
import { useLenis } from "lenis/react";

// Si tu navbar es fija, poné acá su alto para que el ancla no quede tapada.
const OFFSET_NAVBAR = -80;

/**
 * Reemplaza al ScrollToTop anterior.
 *
 * Con Lenis activo no se puede usar window.scrollTo: Lenis mantiene su
 * propia posición interpolada y volvería a arrastrar la página. Hay que
 * pedírselo a él.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const lenis = useLenis();

  useEffect(() => {
    // Si hay ancla, vamos a esa sección con desplazamiento suave.
    if (hash) {
      // Un frame de espera: el contenido de la ruta nueva todavía se monta.
      const id = requestAnimationFrame(() => {
        const el = document.querySelector(hash);
        if (!el) return;

        if (lenis) {
          lenis.scrollTo(el as HTMLElement, { offset: OFFSET_NAVBAR });
        } else {
          el.scrollIntoView({ behavior: "smooth" });
        }
      });
      return () => cancelAnimationFrame(id);
    }

    // Sin ancla: arriba de todo, instantáneo. Animar este salto hace que
    // cada cambio de página se vea como un desplazamiento largo y molesto.
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, lenis]);

  return null;
}