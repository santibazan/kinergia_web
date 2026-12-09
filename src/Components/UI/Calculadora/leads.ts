// ───────────────────────────────────────────────────────────────
// Captura de leads y consultas
//
// Qué hace este archivo:
//   · recuerda de dónde vino la persona (anuncio, campaña, creativo)
//   · manda el lead a la planilla cuando alguien completa una calculadora
//   · manda la consulta cuando alguien escribe desde el formulario de contacto
//   · avisa al píxel de Meta que hubo una conversión
//
// El que recibe todo esto del otro lado es leads-apps-script.gs,
// que vive en Google, no acá.
// ───────────────────────────────────────────────────────────────

// ⬇️ URL del Apps Script. Termina en /exec. Mientras esté vacía, nada se
//    envía: sale por la consola del navegador para que puedas probar igual.
export const LEADS_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbxPQ_C9YV37Fgm2worWhWPwEz25edIpQX8vof1XxDk8uEQxoXc9gbtj4U-OQiVrSwmT/exec";

const CLAVE_ATRIBUCION = "kinergia_atribucion";

const PARAMS_ATRIBUCION = [
  "utm_source", // de dónde vino: instagram, google, facebook...
  "utm_medium", // qué tipo de tráfico: paid_social, cpc, email...
  "utm_campaign", // qué campaña: electrica_oct, termotanque_oct...
  "utm_content", // qué creativo: video_techo, carrusel_ducha...
  "utm_term",
  "fbclid", // lo agrega Meta solo, identifica el clic
  "gclid", // lo agrega Google solo
] as const;

type ParamAtribucion = (typeof PARAMS_ATRIBUCION)[number];

export type TipoCalculadora = "electrica" | "termotanque";

export type Atribucion = Partial<Record<ParamAtribucion, string>> & {
  landing?: string;
  referrer?: string;
};

// Payload plano a propósito: así cada campo cae en su propia columna
// de la planilla, en lugar de quedar como un JSON apelmazado en una celda.
export interface DatosLead {
  calculadora: TipoCalculadora;
  nombre: string;
  whatsapp: string;
  email?: string;
  tipo_instalacion: string;
  consumo?: string;
  sistema?: string;
  ahorro_mensual_ars?: number;
  inversion_usd?: number;
}

export interface DatosConsulta {
  nombre: string;
  email: string;
  mensaje: string;
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

/**
 * Guarda los parámetros de campaña en cuanto la persona entra al sitio.
 * Llamalo UNA vez al montar la app (App.tsx).
 *
 * Van a sessionStorage porque la URL cambia al navegar y los parámetros
 * se perderían antes de que la persona complete el formulario.
 */
export function capturarAtribucion(): void {
  try {
    const actuales = new URLSearchParams(window.location.search);
    const encontrados: Atribucion = {};

    PARAMS_ATRIBUCION.forEach((p) => {
      const valor = actuales.get(p);
      if (valor) encontrados[p] = valor;
    });

    // Si esta visita no trae parámetros, no pisamos lo que ya estaba:
    // puede ser alguien que vino de un anuncio y navegó por el sitio.
    if (Object.keys(encontrados).length === 0) return;

    encontrados.landing = window.location.pathname + window.location.search;
    encontrados.referrer = document.referrer || "directo";

    sessionStorage.setItem(CLAVE_ATRIBUCION, JSON.stringify(encontrados));
  } catch {
    // sessionStorage bloqueado (modo privado, cookies restringidas).
    // Seguimos sin atribución: no es motivo para romper nada.
  }
}

/** Útil para revisar desde la consola qué atribución quedó guardada. */
export function getAtribucion(): Atribucion {
  try {
    const guardado = sessionStorage.getItem(CLAVE_ATRIBUCION);
    return guardado ? (JSON.parse(guardado) as Atribucion) : {};
  } catch {
    return {};
  }
}

/**
 * Envío al endpoint, compartido por los dos formularios.
 * Nunca lanza excepción ni bloquea la UI: si falla, devuelve false.
 */
async function postear(payload: Record<string, unknown>): Promise<boolean> {
  if (!LEADS_ENDPOINT) {
    console.warn("[leads] Falta LEADS_ENDPOINT. Sin enviar:", payload);
    return false;
  }

  try {
    const res = await fetch(LEADS_ENDPOINT, {
      method: "POST",
      // text/plain y no application/json a propósito: Apps Script rechaza
      // el preflight CORS de un POST con JSON. El script lo parsea igual.
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      console.warn("[leads] El endpoint respondió", res.status, payload);
      return false;
    }

    // Apps Script responde 200 aunque el script falle por dentro, así que
    // hay que mirar el cuerpo. Si no se puede leer, lo damos por bueno:
    // mejor eso que ensuciar la consola con falsas alarmas.
    const cuerpo = await res.json().catch(() => null);
    if (cuerpo && cuerpo.ok === false) {
      console.warn(
        "[leads] Recibido pero no guardado:",
        cuerpo.error,
        payload,
      );
      return false;
    }

    return true;
  } catch (err) {
    console.warn("[leads] No se pudo enviar:", err, payload);
    return false;
  }
}

/**
 * Lead de una calculadora → hoja "Leads".
 * Si falla, la persona igual ve su resultado.
 */
export async function enviarLead(datos: DatosLead): Promise<boolean> {
  return postear({
    ...datos,
    ...getAtribucion(),
    fecha: new Date().toISOString(),
  });
}

/**
 * Consulta del formulario de contacto → hoja "Consultas".
 * El campo `formulario` es lo que usa el Apps Script para saber
 * en qué hoja escribir.
 */
export async function enviarConsulta(datos: DatosConsulta): Promise<boolean> {
  return postear({
    formulario: "contacto",
    ...datos,
    ...getAtribucion(),
    fecha: new Date().toISOString(),
  });
}

/**
 * Avisa al píxel de Meta de una conversión ("Lead", "Contact").
 * Sin píxel cargado no hace nada: está guardado con window.fbq?.
 */
export function track(evento: string, params?: Record<string, unknown>): void {
  try {
    window.fbq?.("track", evento, params);
  } catch {
    /* píxel ausente o bloqueado por un adblock */
  }
}