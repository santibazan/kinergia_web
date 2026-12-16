// ───────────────────────────────────────────────────────────────
// Lectura de factura de luz con IA (función de Vercel)
//
// La calculadora eléctrica manda acá una foto o un PDF de la factura.
// Claude lee el total, los kWh y el período, y devolvemos esos números
// pasados a valores mensuales para que la calculadora se complete sola.
//
// · La clave de la API vive SOLO en las variables de entorno de Vercel
//   (ANTHROPIC_API_KEY). Nunca va en el código de la web.
// · La imagen no se guarda en ningún lado: se lee y se descarta.
// ───────────────────────────────────────────────────────────────

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

const MODELO = "claude-opus-5-5";

// El cuerpo de una función de Vercel admite hasta 4,5 MB. La web achica las
// fotos antes de mandarlas; esto es el tope por las dudas.
const MAX_BASE64_CHARS = 4_000_000;

const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"] as const;
type TipoImagen = (typeof TIPOS_IMAGEN)[number];
const TIPO_PDF = "application/pdf";

// Límite simple por IP para que nadie use la función de forma abusiva.
// Vive en la memoria de cada instancia: frena el abuso casual, no un ataque
// distribuido. Para algo más firme habría que usar un almacén compartido.
const LIMITE_POR_HORA = 8;
const usosPorIp = new Map<string, number[]>();

function superaLimite(ip: string): boolean {
  const ahora = Date.now();
  const recientes = (usosPorIp.get(ip) ?? []).filter((t) => ahora - t < 3_600_000);
  if (recientes.length >= LIMITE_POR_HORA) {
    usosPorIp.set(ip, recientes);
    return true;
  }
  recientes.push(ahora);
  usosPorIp.set(ip, recientes);
  return false;
}

// Dominios desde los que se acepta la llamada (además de localhost para probar).
function origenPermitido(origin: string | null): boolean {
  if (!origin) return false;
  try {
    const host = new URL(origin).hostname;
    return (
      host === "kinergiasas.com" ||
      host.endsWith(".kinergiasas.com") ||
      host.endsWith(".vercel.app") ||
      host === "localhost" ||
      host === "127.0.0.1"
    );
  } catch {
    return false;
  }
}

const EsquemaFactura = z.object({
  es_factura_electrica: z
    .boolean()
    .describe("true solo si el documento es una factura de energía eléctrica"),
  total_ars: z
    .number()
    .nullable()
    .describe("Total a pagar de la factura, en pesos. null si no se lee con claridad"),
  consumo_kwh: z
    .number()
    .nullable()
    .describe("Energía consumida en el período facturado, en kWh. null si no se lee con claridad"),
  dias_periodo: z
    .number()
    .nullable()
    .describe("Cantidad de días del período de consumo facturado. null si no figura"),
  distribuidora: z
    .string()
    .nullable()
    .describe("Nombre de la distribuidora (Edenor, Edesur, EDEA, etc.). null si no figura"),
});

const INSTRUCCIONES = `Leés facturas de luz argentinas para una calculadora de energía solar.
Extraé los datos pedidos tal como figuran en la factura. Reglas:
- total_ars: el importe total a pagar del período, en pesos, como número (sin puntos de miles). No uses saldos anteriores ni importes de otros períodos.
- consumo_kwh: la energía activa consumida en el período facturado. Si hay varias franjas (pico, valle, resto), sumalas. No uses el historial de consumos.
- dias_periodo: los días entre la lectura anterior y la actual del período facturado.
- Si un dato no se lee con claridad, devolvé null. Nunca inventes ni estimes un número.
- Si el documento no es una factura de energía eléctrica, marcá es_factura_electrica en false y el resto en null.`;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });

export async function POST(request: Request): Promise<Response> {
  if (!origenPermitido(request.headers.get("origin"))) {
    return json(403, { error: "Origen no permitido" });
  }

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "desconocida";
  if (superaLimite(ip)) {
    return json(429, { error: "Hiciste muchos intentos seguidos. Probá de nuevo en un rato o cargá los datos a mano." });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("leer-factura: falta ANTHROPIC_API_KEY en las variables de entorno");
    return json(503, { error: "La lectura automática no está disponible ahora. Cargá los datos a mano." });
  }

  let archivo: string, tipo: string;
  try {
    const body = (await request.json()) as { archivo?: unknown; tipo?: unknown };
    if (typeof body.archivo !== "string" || typeof body.tipo !== "string") throw new Error();
    archivo = body.archivo;
    tipo = body.tipo;
  } catch {
    return json(400, { error: "No recibimos el archivo." });
  }

  const esPdf = tipo === TIPO_PDF;
  if (!esPdf && !TIPOS_IMAGEN.includes(tipo as TipoImagen)) {
    return json(400, { error: "Subí una foto (JPG, PNG) o un PDF de la factura." });
  }
  if (archivo.length > MAX_BASE64_CHARS || !/^[A-Za-z0-9+/]+=*$/.test(archivo)) {
    return json(400, { error: "El archivo es demasiado grande o no se pudo leer." });
  }

  const adjunto: Anthropic.Beta.BetaContentBlockParam = esPdf
    ? { type: "document", source: { type: "base64", media_type: TIPO_PDF, data: archivo } }
    : { type: "image", source: { type: "base64", media_type: tipo as TipoImagen, data: archivo } };

  const client = new Anthropic();

  try {
    const respuesta = await client.beta.messages.parse({
      model: MODELO,
      max_tokens: 4000,
      // Extraer números es una tarea simple: esfuerzo bajo = más rápido y barato.
      output_config: { effort: "low", format: betaZodOutputFormat(EsquemaFactura) },
      // Si el modelo declina por política, la API reintenta sola con otro modelo.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: INSTRUCCIONES,
      messages: [
        {
          role: "user",
          content: [adjunto, { type: "text", text: "Extraé los datos de esta factura." }],
        },
      ],
    });

    const datos = respuesta.parsed_output;
    if (respuesta.stop_reason === "refusal" || !datos) {
      return json(422, { error: "No pudimos leer la factura. Cargá los datos a mano." });
    }
    if (!datos.es_factura_electrica) {
      return json(422, { error: "Eso no parece una factura de luz. Probá con otra foto." });
    }

    const total = datos.total_ars && datos.total_ars > 0 ? datos.total_ars : null;
    const kwh = datos.consumo_kwh && datos.consumo_kwh > 0 ? datos.consumo_kwh : null;
    if (!total && !kwh) {
      return json(422, { error: "No se leen bien los números. Probá con una foto más nítida y de frente." });
    }

    // La calculadora trabaja con valores mensuales. Si la factura es
    // bimestral (o de otro largo), la pasamos a 30 días. Total y consumo se
    // escalan igual, así que el costo por kWh no cambia.
    const dias = datos.dias_periodo && datos.dias_periodo >= 20 && datos.dias_periodo <= 100 ? datos.dias_periodo : null;
    const factor = dias && (dias < 25 || dias > 35) ? 30 / dias : 1;

    return json(200, {
      total_mensual_ars: total ? Math.round(total * factor) : null,
      consumo_mensual_kwh: kwh ? Math.round(kwh * factor) : null,
      dias_periodo: dias,
      ajustado_a_mensual: factor !== 1,
      distribuidora: datos.distribuidora,
    });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return json(429, { error: "Hay mucha demanda en este momento. Cargá los datos a mano o probá en un rato." });
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`leer-factura: error de la API ${error.status}: ${error.message}`);
    } else {
      console.error("leer-factura: error inesperado", error);
    }
    return json(502, { error: "No pudimos leer la factura. Cargá los datos a mano." });
  }
}
