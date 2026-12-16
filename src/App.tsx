import { useEffect, useState } from "react";
import { ReactLenis } from "lenis/react";
import { AppRouter } from "./Routes/AppRouter";
import ScrollToTop from "./Components/UI/Scroll/ScrollToTop";
import BotonSubir from "./Components/UI/Scroll/BotonSubir";
import AvisoCookies from "./Components/UI/Legal/AvisoCookies";
import BotonWhatsApp from "./Components/UI/WhatsApp/BotonWhatsApp";
import { capturarAtribucion } from "./Components/UI/Calculadora/leads";

// ── Ajustes del scroll ──
// duration: cuánto tarda en alcanzar la posición real. Más alto = más pesado.
//           1.2 ya se siente notoriamente suave; 1.6-2 es francamente lento.
// easing:   curva exponencial. Arranca rápido y se asienta despacio al final.
// wheelMultiplier: cuánto avanza por cada golpe de rueda. Bajarlo da más
//           sensación de peso, pero obliga a scrollear más para recorrer.
const OPCIONES_LENIS = {
  duration: 1.2,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 1.6,
};

function App() {
  // Quien tenga activado "reducir movimiento" en su sistema operativo
  // navega con el scroll nativo. Para esas personas la inercia no es un
  // efecto lindo: puede producir mareo.
  const [animar, setAnimar] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const aplicar = () => setAnimar(!mq.matches);
    aplicar();
    mq.addEventListener("change", aplicar);
    return () => mq.removeEventListener("change", aplicar);
  }, []);

  useEffect(() => {
    capturarAtribucion();
  }, []);

  useEffect(() => {
    document.body.classList.add("preload");
    const timer = setTimeout(() => {
      document.body.classList.remove("preload");
      document.body.classList.add("loaded");
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  const contenido = (
    <>
      <ScrollToTop />
      <AppRouter />
      <BotonSubir />
      <BotonWhatsApp />
      <AvisoCookies />
    </>
  );

  if (!animar) return contenido;

  return (
    <ReactLenis root options={OPCIONES_LENIS}>
      {contenido}
    </ReactLenis>
  );
}

export default App;
