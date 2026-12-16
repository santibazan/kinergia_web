// ───────────────────────────────────────────────────────────────
// Manda la foto o el PDF de la factura a /api/leer-factura, que la lee con
// IA y devuelve el total y el consumo mensuales.
//
// Las fotos se achican en el navegador antes de enviarse: una foto de
// celular pesa 3-8 MB y la factura se lee igual de bien con mucho menos.
// ───────────────────────────────────────────────────────────────

export interface DatosFactura {
  total_mensual_ars: number | null;
  consumo_mensual_kwh: number | null;
  dias_periodo: number | null;
  ajustado_a_mensual: boolean;
  distribuidora: string | null;
}

const LADO_MAX_PX = 1600;
const MAX_PDF_BYTES = 3 * 1024 * 1024;

const sinPrefijo = (dataUrl: string) => dataUrl.slice(dataUrl.indexOf(",") + 1);

function leerComoDataUrl(archivo: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result as string);
    lector.onerror = () => reject(new Error("No se pudo leer el archivo."));
    lector.readAsDataURL(archivo);
  });
}

async function achicarImagen(archivo: File): Promise<string> {
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO_MAX_PX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo procesar la foto.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return sinPrefijo(canvas.toDataURL("image/jpeg", 0.85));
}

export async function leerFactura(archivo: File): Promise<DatosFactura> {
  let contenido: string;
  let tipo: string;

  if (archivo.type === "application/pdf") {
    if (archivo.size > MAX_PDF_BYTES) {
      throw new Error("El PDF es muy pesado. Probá con una foto de la factura.");
    }
    contenido = sinPrefijo(await leerComoDataUrl(archivo));
    tipo = "application/pdf";
  } else if (archivo.type.startsWith("image/")) {
    try {
      contenido = await achicarImagen(archivo);
    } catch {
      // Formatos que el navegador no sabe abrir (p. ej. HEIC en Chrome).
      throw new Error("No pudimos abrir esa foto. Probá sacando una captura de pantalla o subiendo un JPG.");
    }
    tipo = "image/jpeg";
  } else {
    throw new Error("Subí una foto o un PDF de la factura.");
  }

  let respuesta: Response;
  try {
    respuesta = await fetch("/api/leer-factura", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ archivo: contenido, tipo }),
    });
  } catch {
    throw new Error("No hay conexión. Cargá los datos a mano.");
  }

  const cuerpo = (await respuesta.json().catch(() => null)) as
    | (DatosFactura & { error?: string })
    | null;

  if (!respuesta.ok || !cuerpo) {
    throw new Error(cuerpo?.error ?? "No pudimos leer la factura. Cargá los datos a mano.");
  }
  return cuerpo;
}
