import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { useLenis } from "lenis/react";
import styles from "./Productos.module.css";

import imgTecho from "../../../images/instalacion-techo.jpg";
import imgEquipos from "../../../images/equipos-inversor-bateria-cargador.jpg";
import imgVista from "../../../images/instalacion-vista-general.jpg";
import imgCurso from "../../../images/instalacion-en-curso.jpg";

const WHATSAPP = "https://wa.me/5491126314831";

// ── Íconos ──
const IconoCasa = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V21h14V9.5" />
    <path d="M10 21v-6h4v6" />
  </svg>
);

const IconoComercio = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9h18l-1.5-5.5h-15L3 9z" />
    <path d="M4.5 9v11h15V9" />
    <path d="M9 20v-6h6v6" />
  </svg>
);

const IconoIndustria = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 21V10l6 4V10l6 4V7h6v14z" />
    <path d="M3 21h18" />
  </svg>
);

const IconoAuto = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 17h14M6.5 17a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM20.5 17a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />
    <path d="M4 17v-4l2-5h12l2 5v4" />
    <path d="M13 3 10.5 7h3L11 11" />
  </svg>
);

const IconoLlama = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-1.8.9-3.4 1.8-4.5.4 1.2 1.2 2 2.2 2 0-2.5 1-5 1-6.5z" />
  </svg>
);

// ── Soluciones, agrupadas por a quién le sirven ──
const SOLUCIONES = [
  {
    icono: IconoCasa,
    tag: "Hogares",
    title: "Sistemas solares para tu casa",
    desc: "Analizamos tu factura, tu ubicación y tu consumo para diseñar el sistema que corresponde. Ni más grande de lo necesario, ni insuficiente.",
    bullets: [
      "Paneles, inversor, estructura y protecciones",
      "Instalación y puesta en marcha",
      "Monitoreo y asesoramiento posterior",
      "Trámite de Usuario-Generador",
    ],
    calculadora: "/calculadoras?tipo=electrica",
  },
  {
    icono: IconoComercio,
    tag: "Comercios",
    title: "Energía para tu local o negocio",
    desc: "En un comercio la energía es un costo fijo que golpea directo a la rentabilidad. Y como el consumo ocurre de día, el aprovechamiento solar es mayor que en una vivienda.",
    bullets: [
      "Mayor aprovechamiento por consumo diurno",
      "Previsibilidad frente a los aumentos de tarifa",
      "Dimensionamiento según curva de consumo",
    ],
    calculadora: "/calculadoras?tipo=electrica",
  },
  {
    icono: IconoIndustria,
    tag: "Industria y galpones",
    title: "Eficiencia energética para tu empresa",
    desc: "Antes de sumar generación, medimos. Muchas veces la mayor ganancia está en corregir lo que se desperdicia, no en instalar más potencia.",
    bullets: [
      "Diagnóstico y análisis energético",
      "Reducción de costos operativos",
      "Integración de generación solar",
      "Medición de huella de carbono",
    ],
  },
  {
    icono: IconoAuto,
    tag: "Movilidad eléctrica",
    title: "Auto eléctrico + energía solar",
    desc: "Cargar el auto con energía de la red anula buena parte del ahorro. Con generación propia, cada carga sale de tu techo.",
    bullets: [
      "Cargadores de 7,4 / 11 / 22 kW",
      "Carga más rápida y segura que un cable de emergencia",
      "Control y monitoreo desde la app",
      "Dimensionado junto al sistema solar",
    ],
  },
  {
    icono: IconoLlama,
    tag: "Sin gas natural",
    title: "Casas y barrios sin gas natural",
    desc: "Si dependés por completo de la electricidad, antes de encarar una obra de gas conviene comparar. Energía solar más eficiencia suele resolver lo mismo sin romper paredes.",
    bullets: [
      "No cambiás cocina, termotanque ni caldera eléctrica",
      "Menor dependencia de la red",
      "Se potencia si sumás un auto eléctrico",
      "Más de 20 años de vida útil del sistema",
    ],
    nota: "El tiempo de recupero depende del consumo, la tarifa y el sistema instalado.",
    calculadora: "/calculadoras?tipo=termotanque",
  },
];

// ── Equipamiento ──
// ⚠️ Modelos tomados de las fichas técnicas del Drive. Conviene que Aldo
//    confirme las especificaciones antes de publicar, y que se suban los
//    PDF al sitio para completar el campo `datasheet` de cada ítem.
const EQUIPAMIENTO = [
  {
    categoria: "Paneles solares",
    marca: "Jinko Solar",
    modelo: "JKM605-630N",
    specs: ["605 – 630 W", "Tecnología N-type", "Bifacial, doble vidrio"],
    datasheet: "",
  },
  {
    categoria: "Inversores",
    marca: "Solplanet",
    modelo: "HT3 Series",
    specs: ["Híbrido 8 – 12 kW", "On-grid, híbrido o con baterías", "Monitoreo por app"],
    datasheet: "",
  },
  {
    categoria: "Cargadores para auto eléctrico",
    marca: "Solplanet",
    modelo: "Sol Apollo Series",
    specs: ["7,4 / 11 / 22 kW", "Carga en modo 3", "Control desde la app"],
    datasheet: "",
  },
  {
    categoria: "Termotanques y colectores solares",
    marca: "Agua caliente sanitaria",
    modelo: "Termosifón y presurizables",
    specs: ["Circulación natural o presurizada", "Placa plana o tubos heat pipe", "Con apoyo auxiliar"],
    datasheet: "",
  },
];

// ── Fotos de instalaciones ──
const INSTALACIONES = [
  { img: imgTecho, alt: "Instalación de paneles solares sobre techo plano en barrio cerrado", pie: "Sistema sobre techo plano con estructura lastrada" },
  { img: imgEquipos, alt: "Inversor, batería y cargador de auto eléctrico instalados en pared exterior", pie: "Inversor híbrido, batería y cargador de auto eléctrico" },
  { img: imgVista, alt: "Vista general de una instalación solar residencial durante el montaje", pie: "Montaje de estructura y módulos" },
  { img: imgCurso, alt: "Técnico instalando deflectores en una instalación solar", pie: "Colocación de deflectores" },
];

// Flecha reutilizable del lightbox
const Chevron = ({ hacia }: { hacia: "izq" | "der" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={hacia === "izq" ? "M15 5 8 12l7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

const ProductosUI: React.FC = () => {
  // Índice de la foto ampliada, o null si el visor está cerrado.
  const [ampliada, setAmpliada] = useState<number | null>(null);
  const lenis = useLenis();

  const cerrar = useCallback(() => setAmpliada(null), []);

  const mover = useCallback((paso: number) => {
    setAmpliada((i) =>
      i === null ? i : (i + paso + INSTALACIONES.length) % INSTALACIONES.length,
    );
  }, []);

  useEffect(() => {
    if (ampliada === null) return;

    // Con Lenis activo, overflow:hidden no alcanza: Lenis intercepta la
    // rueda y seguiría desplazando el fondo por detrás del visor.
    lenis?.stop();
    document.body.style.overflow = "hidden";

    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar();
      if (e.key === "ArrowRight") mover(1);
      if (e.key === "ArrowLeft") mover(-1);
    };
    window.addEventListener("keydown", alPresionar);

    return () => {
      lenis?.start();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", alPresionar);
    };
  }, [ampliada, lenis, cerrar, mover]);

  return (
    <section className={styles.page}>
      <div className={styles.inner}>
        {/* ── Encabezado ── */}
        <header className={styles.header}>
          <p className={styles.eyebrow}>Kinergia Solar</p>
          <h1 className={styles.title}>Productos y soluciones</h1>
          <p className={styles.subtitle}>
            Diseñamos, instalamos y ponemos en marcha sistemas de energía solar
            para hogares, comercios, industrias y movilidad eléctrica. Cada
            proyecto arranca midiendo el consumo real.
          </p>
        </header>

        {/* ── Soluciones ── */}
        <h2 className={styles.sectionTitle}>Según a quién le sirve</h2>

        <div className={styles.soluciones}>
          {SOLUCIONES.map((s) => (
            <article key={s.title} className={styles.solucion}>
              <div className={styles.solucionTop}>
                <span className={styles.solucionIcono}>{s.icono}</span>
                <span className={styles.solucionTag}>{s.tag}</span>
              </div>

              <h3 className={styles.solucionTitle}>{s.title}</h3>
              <p className={styles.solucionDesc}>{s.desc}</p>

              <ul className={styles.bullets}>
                {s.bullets.map((b) => (
                  <li key={b} className={styles.bullet}>
                    <span className={styles.check} aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4.5 12.5 10 18 20 6" />
                      </svg>
                    </span>
                    {b}
                  </li>
                ))}
              </ul>

              {s.nota && <p className={styles.nota}>{s.nota}</p>}

              {s.calculadora && (
                <Link to={s.calculadora} className={styles.solucionLink}>
                  Calculá tu sistema
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              )}
            </article>
          ))}
        </div>

        {/* ── Equipamiento ── */}
        <h2 className={styles.sectionTitle}>Con qué trabajamos</h2>
        <p className={styles.sectionLead}>
          Las marcas y modelos que instalamos. Si querés comparar presupuestos,
          estos son los datos que conviene mirar.
        </p>

        <div className={styles.equipos}>
          {EQUIPAMIENTO.map((e) => (
            <article key={e.categoria} className={styles.equipo}>
              <p className={styles.equipoCat}>{e.categoria}</p>
              <p className={styles.equipoMarca}>{e.marca}</p>
              <p className={styles.equipoModelo}>{e.modelo}</p>

              <ul className={styles.equipoSpecs}>
                {e.specs.map((sp) => (
                  <li key={sp}>{sp}</li>
                ))}
              </ul>

              {e.datasheet && (
                <a
                  href={e.datasheet}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.equipoFicha}
                >
                  Ficha técnica (PDF)
                </a>
              )}
            </article>
          ))}
        </div>

        {/* ── Instalaciones ── */}
        <h2 className={styles.sectionTitle}>Instalaciones realizadas</h2>

        <div className={styles.galeria}>
          {INSTALACIONES.map((f, i) => (
            <figure key={f.pie} className={styles.foto}>
              <button
                type="button"
                className={styles.fotoBtn}
                onClick={() => setAmpliada(i)}
                aria-label={`Ampliar imagen: ${f.pie}`}
              >
                <img src={f.img} alt={f.alt} loading="lazy" className={styles.fotoImg} />
                <span className={styles.fotoLupa} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.3-4.3M11 8v6M8 11h6" />
                  </svg>
                </span>
              </button>
              <figcaption className={styles.fotoPie}>{f.pie}</figcaption>
            </figure>
          ))}
        </div>

        {/* ── Cierre ── */}
        <div className={styles.cierre}>
          <div>
            <p className={styles.cierreTitle}>
              ¿No sabés cuál de todas estas opciones te conviene?
            </p>
            <p className={styles.cierreDesc}>
              Contanos tu consumo y lo vemos juntos. Sin compromiso.
            </p>
          </div>
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.cierreCta}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z M12 0C5.373 0 0 5.373 0 12c0 2.136.558 4.139 1.535 5.874L.057 23.882a.75.75 0 00.981.904l6.184-1.981A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.725 9.725 0 01-4.952-1.355l-.355-.21-3.676 1.177 1.149-3.585-.23-.368A9.712 9.712 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z" />
            </svg>
            Consultanos por WhatsApp
          </a>
        </div>
      </div>

      {/* ── Visor de imagen ampliada ── */}
      {ampliada !== null && (
        <div
          className={styles.visor}
          role="dialog"
          aria-modal="true"
          aria-label="Imagen ampliada"
          onClick={cerrar}
        >
          <button
            type="button"
            className={styles.visorCerrar}
            onClick={cerrar}
            aria-label="Cerrar"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          <button
            type="button"
            className={`${styles.visorNav} ${styles.visorPrev}`}
            onClick={(e) => {
              e.stopPropagation();
              mover(-1);
            }}
            aria-label="Imagen anterior"
          >
            <Chevron hacia="izq" />
          </button>

          {/* stopPropagation para que el clic sobre la foto no cierre el visor */}
          <figure
            className={styles.visorFigura}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={INSTALACIONES[ampliada].img}
              alt={INSTALACIONES[ampliada].alt}
              className={styles.visorImg}
            />
            <figcaption className={styles.visorPie}>
              {INSTALACIONES[ampliada].pie}
              <span className={styles.visorContador}>
                {ampliada + 1} / {INSTALACIONES.length}
              </span>
            </figcaption>
          </figure>

          <button
            type="button"
            className={`${styles.visorNav} ${styles.visorNext}`}
            onClick={(e) => {
              e.stopPropagation();
              mover(1);
            }}
            aria-label="Imagen siguiente"
          >
            <Chevron hacia="der" />
          </button>
        </div>
      )}

    </section>
  );
};

export default ProductosUI;