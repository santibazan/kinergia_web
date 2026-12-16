import { useState } from "react";
import styles from "./CalculadoraElectrica.module.css";
import { enviarLead, track } from "./leads";
import { useDolarBlue } from "./cotizacion";
import { leerFactura } from "./leerFactura";

// ── Constantes técnicas ──
// Horas de sol pico, promedio anual, para el área de cobertura (Buenos Aires).
// Define directo la cantidad de paneles: si en algún momento instalan en otra
// zona, este es el número a cambiar. Valor de referencia, a validar con el
// dato de medición real que maneje el ingeniero.
const HORAS_SOL_PICO = 4.8; // horas de sol pico, promedio anual — Buenos Aires
const EFICIENCIA_SISTEMA = 0.82; // pérdidas por temperatura, inversor, cableado
const POTENCIA_PANEL_W = 615; // panel estándar monocristalino actual
const PRECIO_WP_USD = 0.5; // precio instalado por Wp (USD, mercado ARG 2026)

// Costo efectivo del kWh para quien no tiene la factura a mano.
// Origen: informe del IIEP-UBA/Conicet de octubre de 2026 — factura media
// nacional sin subsidio de $95.641 para un consumo de 265 kWh/mes, o sea
// unos $361/kWh. Contrastado contra una factura real de EDEMSA (Mendoza):
// $69.266 por 200 kWh = $346/kWh.
// ⚠️ Las tarifas suben seguido: revisar este número cada pocos meses.
const COSTO_KWH_PROMEDIO_ARS = 360;
// const VIDA_UTIL_ANOS = 25;

// Rango plausible de costo efectivo ($/kWh) para detectar datos mal cargados.
const COSTO_MIN_ARS = 50;
const COSTO_MAX_ARS = 5000;

const URL_GEN_DISTRIBUIDA =
  "https://www.argentina.gob.ar/economia/energia/generacion-distribuida";

type Tipo = "residencial" | "comercial" | "industrial";

interface FormState {
  factura: string;
  kwh: string;
  tipo: Tipo;
  nombre: string;
  whatsapp: string;
  email: string;
}

interface Resultado {
  consumoKwh: number;
  facturaArs: number;
  costoEfectivoArsKwh: number;
  consumoEstimado: boolean; // true = los kWh se dedujeron del importe
  potenciaSistemaKw: number;
  cantidadPaneles: number;
  coberturaPorc: number;
  ahorroMensualArs: number;
  ahorroAnualArs: number;
  inversionEstimadaUsd: number;
  inversionEstimadaArs: number;
  paybackAnios: number;
  nombre: string;
  whatsapp: string;
}

const TIPO_LABELS: Record<Tipo, string> = {
  residencial: "Residencial",
  comercial: "Comercial",
  industrial: "Industrial / Galpón",
};

// Porcentaje de la factura que el sistema llega a cubrir.
//
// Los paneles generan de día, pero no todos consumen de día. Una vivienda
// tiene su pico a la noche, cuando ya no hay generación: el excedente del
// mediodía se inyecta a la red y se compensa a un valor menor al de compra.
// Un comercio o una industria consumen justo en el horario de generación,
// así que aprovechan en el momento una porción mucho mayor.
//
// ⚠️ Valores de referencia. Deberían ajustarse con los perfiles de consumo
//    reales de los clientes ya instalados.
const COBERTURA_POR_TIPO: Record<Tipo, number> = {
  residencial: 0.5,
  comercial: 0.65,
  industrial: 0.75,
};

const pesos = (n: number) => n.toLocaleString("es-AR", { maximumFractionDigits: 0 });

export const CalculadoraElectricaUI: React.FC = () => {
  // Cotización del día; si la API falla, cae al respaldo.
  const tc = useDolarBlue();
  const [form, setForm] = useState<FormState>({
    factura: "",
    kwh: "",
    tipo: "residencial",
    nombre: "",
    whatsapp: "",
    email: "",
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [result, setResult] = useState<Resultado | null>(null);
  const [loading, setLoading] = useState(false);

  // ── Lectura de la factura con IA ──
  // "leida" queda en true si los números vinieron de la foto, para que el
  // lead lo diga y quien atiende sepa que son datos reales, no estimados.
  const [lectura, setLectura] = useState<"idle" | "leyendo" | "ok" | "error">("idle");
  const [mensajeLectura, setMensajeLectura] = useState("");
  const [leida, setLeida] = useState(false);

  const alElegirFactura = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    e.target.value = ""; // permite volver a elegir el mismo archivo
    if (!archivo) return;

    setLectura("leyendo");
    setMensajeLectura("");
    try {
      const datos = await leerFactura(archivo);
      setForm((p) => ({
        ...p,
        factura: datos.total_mensual_ars ? String(datos.total_mensual_ars) : p.factura,
        kwh: datos.consumo_mensual_kwh ? String(datos.consumo_mensual_kwh) : p.kwh,
      }));
      setErrors((p) => ({ ...p, factura: undefined, kwh: undefined }));
      setLeida(true);

      const partes = [
        datos.distribuidora ? `Factura de ${datos.distribuidora} leída.` : "Factura leída.",
        datos.ajustado_a_mensual && datos.dias_periodo
          ? `Era de ${datos.dias_periodo} días: la pasamos a valores mensuales.`
          : "",
        !datos.total_mensual_ars || !datos.consumo_mensual_kwh
          ? "Un dato no se leía bien: completalo a mano."
          : "Revisá que los números coincidan.",
      ];
      setMensajeLectura(partes.filter(Boolean).join(" "));
      setLectura("ok");
    } catch (err) {
      setMensajeLectura(
        err instanceof Error ? err.message : "No pudimos leer la factura. Cargá los datos a mano.",
      );
      setLectura("error");
    }
  };

  const set = (field: keyof FormState, value: string) => {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof FormState, string>> = {};
    const factura = parseFloat(form.factura);
    const kwh = parseFloat(form.kwh);

    if (!form.factura || !(factura > 0))
      e.factura = "Ingresá el total de tu factura";

    // El consumo es opcional. Casi todo el mundo sabe cuánto paga de luz,
    // pero muy poca gente sabe cuántos kWh gastó: es un dato que hay que ir
    // a buscar al detalle de la factura. Sin él lo deducimos del importe.
    // Si igual lo cargan, tiene que ser un número válido.
    if (form.kwh.trim() && !(kwh > 0))
      e.kwh = "Si cargás el consumo, tiene que ser mayor a cero";

    // Con ambos cargados, verificamos que la división dé algo razonable.
    if (factura > 0 && kwh > 0) {
      const costo = factura / kwh;
      if (costo < COSTO_MIN_ARS || costo > COSTO_MAX_ARS) {
        e.kwh = `Esos números dan $${pesos(costo)} por kWh. Revisá que la factura y los kWh sean del mismo período.`;
      }
    }

    if (!form.nombre.trim()) e.nombre = "Ingresá tu nombre";
    if (!form.whatsapp.trim()) e.whatsapp = "Ingresá tu WhatsApp";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      e.email = "Ingresá un email válido";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const calcular = () => {
    if (!validate()) return;
    setLoading(true);

    setTimeout(() => {
      const facturaArs = parseFloat(form.factura);
      const tieneConsumo = form.kwh.trim() !== "" && parseFloat(form.kwh) > 0;

      // 1. Costo efectivo: lo que realmente pagás por cada kWh, con cargos
      //    fijos e impuestos incluidos. Suele ser muy superior a la tarifa.
      //    Si no cargaron el consumo usamos el promedio nacional, y con él
      //    deducimos cuántos kWh gastaron a partir de lo que pagaron.
      const costoEfectivo = tieneConsumo
        ? facturaArs / parseFloat(form.kwh)
        : COSTO_KWH_PROMEDIO_ARS;

      const consumoKwh = tieneConsumo
        ? parseFloat(form.kwh)
        : facturaArs / COSTO_KWH_PROMEDIO_ARS;

      // 2. Potencia del sistema necesaria (kWp)
      const energiaDiariaKwh = consumoKwh / 30;
      const potenciaSistemaKw =
        energiaDiariaKwh / (HORAS_SOL_PICO * EFICIENCIA_SISTEMA);

      // 3. Cantidad de paneles
      const cantidadPaneles = Math.ceil(
        (potenciaSistemaKw * 1000) / POTENCIA_PANEL_W,
      );

      // 4. Ahorro mensual, valorizado al costo efectivo.
      //    La cobertura depende del tipo de instalación: ver COBERTURA_POR_TIPO.
      const cobertura = COBERTURA_POR_TIPO[form.tipo];
      const ahorroMensualArs = Math.round(
        consumoKwh * cobertura * costoEfectivo,
      );
      const ahorroAnualArs = ahorroMensualArs * 12;

      // 5. Inversión estimada
      const potenciaInstalada = cantidadPaneles * POTENCIA_PANEL_W; // Wp
      const inversionUsd =
        Math.round((potenciaInstalada * PRECIO_WP_USD) / 100) * 100;
      const inversionArs = inversionUsd * tc;

      // 6. Payback simple
      const payback = parseFloat((inversionArs / ahorroAnualArs).toFixed(1));

      setResult({
        consumoKwh: Math.round(consumoKwh),
        facturaArs: Math.round(facturaArs),
        costoEfectivoArsKwh: Math.round(costoEfectivo),
        consumoEstimado: !tieneConsumo,
        potenciaSistemaKw: parseFloat(potenciaSistemaKw.toFixed(2)),
        cantidadPaneles,
        coberturaPorc: Math.round(cobertura * 100),
        ahorroMensualArs,
        ahorroAnualArs,
        inversionEstimadaUsd: inversionUsd,
        inversionEstimadaArs: inversionArs,
        paybackAnios: payback,
        nombre: form.nombre.trim(),
        whatsapp: form.whatsapp.trim(),
      });

      // ── Captura del lead. Si falla, la persona igual ve su resultado ──
      enviarLead({
        calculadora: "electrica",
        nombre: form.nombre.trim(),
        whatsapp: form.whatsapp.trim(),
        email: form.email.trim() || undefined,
        tipo_instalacion: TIPO_LABELS[form.tipo],
        consumo: tieneConsumo
          ? `${Math.round(consumoKwh)} kWh/mes · factura $${pesos(facturaArs)} · $${pesos(costoEfectivo)}/kWh${leida ? " · leído de foto de factura" : ""}`
          : `~${Math.round(consumoKwh)} kWh/mes ESTIMADOS · factura $${pesos(facturaArs)} · $${pesos(costoEfectivo)}/kWh (promedio nacional)`,
        sistema: `${parseFloat(potenciaSistemaKw.toFixed(2))} kWp (${cantidadPaneles} paneles)`,
        ahorro_mensual_ars: ahorroMensualArs,
        inversion_usd: inversionUsd,
      });

      // Queda inerte hasta que se cargue el píxel de Meta en index.html
      track("Lead", {
        content_name: "Calculadora eléctrica",
        value: inversionUsd,
        currency: "USD",
      });

      setLoading(false);
    }, 700);
  };

  const waMsg = result
    ? encodeURIComponent(
        `Hola! Soy ${result.nombre}. Usé la calculadora de Kinergia Solar y me dio estos resultados:\n\n` +
          `• Consumo: ${result.consumoKwh} kWh/mes · factura $${pesos(result.facturaArs)}\n` +
          `• Mi energía me cuesta $${pesos(result.costoEfectivoArsKwh)}/kWh\n` +
          `• Sistema recomendado: ${result.potenciaSistemaKw} kWp (${result.cantidadPaneles} paneles)\n` +
          `• Ahorro estimado: $${pesos(result.ahorroMensualArs)}/mes\n` +
          `• Tipo: ${TIPO_LABELS[form.tipo]}\n\n` +
          `Quiero una cotización personalizada. Mi WhatsApp: ${result.whatsapp}`,
      )
    : "";

  const resetear = () => {
    setResult(null);
    setForm({
      factura: "",
      kwh: "",
      tipo: "residencial",
      nombre: "",
      whatsapp: "",
      email: "",
    });
    setErrors({});
    setLectura("idle");
    setMensajeLectura("");
    setLeida(false);
  };

  return (
    <div className={styles.page}>
      <div className={styles.wrapper}>
        <div className={styles.inner}>
          {/* ── Izquierda ── */}
          <div className={styles.left}>
            <p className={styles.eyebrow}>Calculadora técnica</p>
            <h1 className={styles.title}>
              Calculá el sistema solar
              <br />
              <span className={styles.accent}>ideal para vos</span>
            </h1>
            <p className={styles.desc}>
              Con el total de tu factura y los kWh que consumiste, calculamos
              cuánto te cuesta realmente la energía, la potencia del sistema que
              necesitás y el ahorro estimado. Los dos datos están en la misma
              factura.
            </p>

            <div className={styles.info}>
              <h2 className={styles.infoTitle}>
                ¿Por qué pedimos los dos datos?
              </h2>
              <p className={styles.infoText}>
                La tarifa que figura en la factura no es lo que terminás
                pagando por cada kWh. Al consumo se le suman cargos fijos,
                impuestos y tasas, que se reparten sobre la energía que
                usaste. Dividir el total facturado por los kWh consumidos da el
                costo efectivo, que suele ser bastante más alto que la tarifa y
                es el número real contra el que hay que comparar una inversión
                solar.
              </p>

              <h2 className={styles.infoTitle}>¿Qué es un sistema solar?</h2>
              <p className={styles.infoText}>
                Un sistema solar fotovoltaico transforma la energía del sol en
                electricidad para el autoconsumo de hogares, comercios e
                industrias. Puede ayudar a reducir el consumo de la red
                eléctrica, los costos de energía y las emisiones.
              </p>
              <p className={styles.infoText}>
                La generación se produce durante las horas de sol. Por la noche,
                el consumo se cubre con energía almacenada en baterías o con la
                electricidad de la distribuidora. En los sistemas conectados a
                la red, los excedentes pueden inyectarse bajo el régimen de
                Usuario-Generador, previa autorización y habilitación. En
                Argentina, este régimen está establecido por la Ley 27.424; en
                la Provincia de Buenos Aires, también por la Ley provincial
                15.325.
              </p>

              <h2 className={styles.infoTitle}>Tipos de sistemas solares</h2>

              <div className={styles.infoItem}>
                <p className={styles.infoItemTitle}>
                  On-grid
                  <span className={styles.infoItemTag}>Conectado a la red</span>
                </p>
                <p className={styles.infoText}>
                  Genera energía solar para reducir el consumo de la red
                  eléctrica. Cuando la producción solar no alcanza, utiliza
                  energía de la distribuidora. Ante un corte de suministro, el
                  sistema se detiene por seguridad y no brinda respaldo
                  eléctrico.
                </p>
                <p className={styles.infoText}>
                  Con la autorización y habilitación correspondientes, podés
                  inscribirte como Usuario-Generador e inyectar a la red los
                  excedentes de energía, que se registran y compensan según la
                  normativa vigente.
                </p>
                <a
                  href={URL_GEN_DISTRIBUIDA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.infoSource}
                >
                  Argentina.gob.ar
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M7 17 17 7M17 7H8M17 7v9" />
                  </svg>
                </a>
              </div>

              <div className={styles.infoItem}>
                <p className={styles.infoItemTitle}>
                  Off-grid
                  <span className={styles.infoItemTag}>Independiente</span>
                </p>
                <p className={styles.infoText}>
                  Funciona sin conexión a la red eléctrica. La energía generada
                  se almacena en baterías para utilizarla cuando no hay sol. Es
                  una alternativa para lugares aislados o sin acceso al servicio
                  eléctrico.
                </p>
              </div>

              <div className={styles.infoItem}>
                <p className={styles.infoItemTitle}>
                  Híbrido
                  <span className={styles.infoItemTag}>Red y baterías</span>
                </p>
                <p className={styles.infoText}>
                  Combina paneles solares, red eléctrica y baterías. Permite
                  aprovechar la energía solar durante el día y utilizar la
                  energía almacenada cuando no hay sol. Además, puede mantener
                  cargas esenciales funcionando durante un corte, según el
                  diseño y la capacidad del sistema.
                </p>
                <p className={styles.infoText}>
                  Si se configura para inyectar excedentes a la red, puede
                  tramitarse bajo el régimen de Usuario-Generador, sujeto a la
                  autorización de la distribuidora y a los requisitos de
                  conexión y habilitación correspondientes.
                </p>
              </div>
            </div>
          </div>

          {/* ── Derecha: formulario / resultado ── */}
          <div className={styles.card}>
            {!result ? (
              <>
                <p className={styles.cardTitle}>Datos de tu última factura</p>

                {/* Lectura automática de la factura */}
                <div className={styles.lecturaBox}>
                  <label
                    className={`${styles.lecturaBtn} ${lectura === "leyendo" ? styles.lecturaBtnOcupado : ""}`}
                  >
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className={styles.lecturaInput}
                      onChange={alElegirFactura}
                      disabled={lectura === "leyendo"}
                    />
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                    {lectura === "leyendo" ? "Leyendo tu factura…" : "Subí una foto de tu factura"}
                  </label>
                  {lectura === "idle" && (
                    <span className={styles.lecturaAyuda}>
                      La leemos y completamos los datos por vos. También sirve el PDF.
                    </span>
                  )}
                  {(lectura === "ok" || lectura === "error") && (
                    <span
                      className={lectura === "ok" ? styles.lecturaOk : styles.error}
                      role="status"
                    >
                      {mensajeLectura}
                    </span>
                  )}
                </div>

                {/* Tipo de instalación */}
                <div className={styles.field}>
                  <label className={styles.label}>Tipo de instalación</label>
                  <div className={styles.typeSwitch}>
                    {(Object.keys(TIPO_LABELS) as Tipo[]).map((t) => (
                      <button
                        key={t}
                        className={`${styles.typeBtn} ${form.tipo === t ? styles.typeBtnActive : ""}`}
                        onClick={() => set("tipo", t)}
                      >
                        {TIPO_LABELS[t]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="c-factura">
                    Total que pagaste
                  </label>
                  <div className={styles.inputWrap}>
                    <span className={styles.prefix}>$</span>
                    <input
                      id="c-factura"
                      type="number"
                      className={`${styles.input} ${styles.inputPrefixed} ${errors.factura ? styles.inputError : ""}`}
                      placeholder="75.000"
                      value={form.factura}
                      onChange={(e) => set("factura", e.target.value)}
                      inputMode="numeric"
                      onWheel={(e) => e.currentTarget.blur()}
                    />
                  </div>
                  {errors.factura && (
                    <span className={styles.error}>{errors.factura}</span>
                  )}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="c-kwh">
                    Consumo de ese mismo período{" "}
                    <span className={styles.opcional}>(opcional)</span>
                  </label>
                  <div className={styles.inputWrap}>
                    <input
                      id="c-kwh"
                      type="number"
                      className={`${styles.input} ${styles.inputSuffixed} ${errors.kwh ? styles.inputError : ""}`}
                      placeholder="159"
                      value={form.kwh}
                      onChange={(e) => set("kwh", e.target.value)}
                      inputMode="numeric"
                      onWheel={(e) => e.currentTarget.blur()}
                    />
                    <span className={styles.suffix}>kWh</span>
                  </div>
                  {errors.kwh ? (
                    <span className={styles.error}>{errors.kwh}</span>
                  ) : (
                    <span className={styles.ayuda}>
                      Está en el detalle de tu factura. Si no lo encontrás,
                      dejalo vacío: lo estimamos nosotros.
                    </span>
                  )}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="c-nombre">
                    Nombre
                  </label>
                  <input
                    id="c-nombre"
                    type="text"
                    className={`${styles.input} ${errors.nombre ? styles.inputError : ""}`}
                    placeholder="Tu nombre"
                    value={form.nombre}
                    onChange={(e) => set("nombre", e.target.value)}
                  />
                  {errors.nombre && (
                    <span className={styles.error}>{errors.nombre}</span>
                  )}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="c-wa">
                    WhatsApp
                  </label>
                  <input
                    id="c-wa"
                    type="tel"
                    className={`${styles.input} ${errors.whatsapp ? styles.inputError : ""}`}
                    placeholder="11 1234 5678"
                    value={form.whatsapp}
                    onChange={(e) => set("whatsapp", e.target.value)}
                  />
                  {errors.whatsapp && (
                    <span className={styles.error}>{errors.whatsapp}</span>
                  )}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="c-email">
                    Email (opcional)
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    className={`${styles.input} ${errors.email ? styles.inputError : ""}`}
                    placeholder="tu@email.com"
                    value={form.email}
                    onChange={(e) => set("email", e.target.value)}
                  />
                  {errors.email && (
                    <span className={styles.error}>{errors.email}</span>
                  )}
                </div>

                <button
                  className={styles.btn}
                  onClick={calcular}
                  disabled={loading}
                >
                  {loading ? "Calculando..." : "Calcular mi sistema →"}
                </button>

                <p className={styles.privacy}>
                  No compartimos tus datos. Solo los usamos para tu cotización.
                </p>
              </>
            ) : (
              <>
                <p className={styles.cardTitle}>
                  Tu sistema solar, {result.nombre}
                </p>

                {/* Costo efectivo: el dato que nadie mira en su factura */}
                <div className={styles.costBox}>
                  <p className={styles.costLabel}>
                    Tu energía hoy te cuesta
                  </p>
                  <p className={styles.costVal}>
                    ${pesos(result.costoEfectivoArsKwh)}
                    <span className={styles.costUnit}> / kWh</span>
                  </p>
                  <p className={styles.costNote}>
                    {result.consumoEstimado ? (
                      <>
                        Es un promedio nacional. Como no cargaste los kWh,
                        estimamos que con ${pesos(result.facturaArs)} consumís
                        unos {result.consumoKwh} kWh por mes. Si encontrás los
                        kWh en tu factura y los cargás, el cálculo se ajusta
                        bastante.
                      </>
                    ) : (
                      <>
                        Surge de dividir tu factura de $
                        {pesos(result.facturaArs)} por los {result.consumoKwh}{" "}
                        kWh que consumiste. Incluye cargos fijos, impuestos y
                        tasas, por eso es más alto que la tarifa que figura en
                        el detalle.
                      </>
                    )}
                  </p>
                </div>

                {/* Métricas principales */}
                <div className={styles.metrics}>
                  <div className={styles.metric}>
                    <p className={styles.metricVal}>
                      {result.potenciaSistemaKw} kWp
                    </p>
                    <p className={styles.metricLabel}>Potencia del sistema</p>
                  </div>
                  <div className={styles.metric}>
                    <p className={styles.metricVal}>{result.cantidadPaneles}</p>
                    <p className={styles.metricLabel}>
                      Paneles de {POTENCIA_PANEL_W}W
                    </p>
                  </div>
                  <div className={styles.metric}>
                    <p className={styles.metricVal}>{result.consumoKwh}</p>
                    <p className={styles.metricLabel}>kWh/mes consumo</p>
                  </div>
                </div>

                {/* Ahorro */}
                <div className={styles.savingsBox}>
                  <div className={styles.savingsItem}>
                    <p className={styles.savingsLabel}>
                      Ahorro mensual estimado
                    </p>
                    <p className={styles.savingsAmount}>
                      ${pesos(result.ahorroMensualArs)}
                    </p>
                  </div>
                  <div className={styles.savingsDivider} />
                  <div className={styles.savingsItem}>
                    <p className={styles.savingsLabel}>Ahorro anual estimado</p>
                    <p className={styles.savingsAmount}>
                      ${pesos(result.ahorroAnualArs)}
                    </p>
                  </div>
                </div>

                <p className={styles.savingsNote}>
                  Calculado sobre el {result.coberturaPorc}% de tu factura, que
                  es lo que una instalación {TIPO_LABELS[form.tipo].toLowerCase()}{" "}
                  suele aprovechar en el momento en que los paneles generan. El
                  resto se inyecta a la red y se compensa a un valor menor.
                </p>

                {/* Inversión */}
                <div className={styles.investBox}>
                  <div className={styles.investRow}>
                    <span>Inversión estimada</span>
                    <strong>
                      USD {pesos(result.inversionEstimadaUsd)}
                    </strong>
                  </div>
                  {/* <div className={styles.investRow}>
                    <span>Tiempo de recupero</span>
                    <strong>{result.paybackAnios} años</strong>
                  </div> */}
                </div>

                {/* Cierre */}
                <div className={styles.pitch}>
                  <p className={styles.pitchLead}>
                    No es un gasto, es una inversión que genera ahorro.
                  </p>
                  <p className={styles.pitchText}>
                    Esta es la inversión necesaria para producir tu propia
                    energía. El ahorro estimado corresponde a la parte del
                    consumo que cubre el sistema; los cargos fijos del servicio
                    se siguen abonando aunque generes tu propia electricidad.
                  </p>
                  <p className={styles.pitchText}>
                    Y si tenés un auto eléctrico, el beneficio se potencia:
                    aprovechás la energía solar para cargarlo en tu casa y
                    generar también tu propia movilidad.
                  </p>
                  <p className={styles.pitchClose}>
                    Energía para tu hogar. Energía para moverte.
                  </p>
                </div>

                <a
                  href={`https://wa.me/5491126314831?text=${waMsg}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.waBtn}
                  onClick={() =>
                    track("Contact", { content_name: "Calculadora eléctrica" })
                  }
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z M12 0C5.373 0 0 5.373 0 12c0 2.136.558 4.139 1.535 5.874L.057 23.882a.75.75 0 00.981.904l6.184-1.981A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.725 9.725 0 01-4.952-1.355l-.355-.21-3.676 1.177 1.149-3.585-.23-.368A9.712 9.712 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"
                    />
                  </svg>
                  Quiero mi cotización personalizada
                </a>

                <button className={styles.resetBtn} onClick={resetear}>
                  Calcular de nuevo
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};