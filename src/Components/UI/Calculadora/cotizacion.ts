import { useEffect, useState } from "react";

/**
 * Tipo de cambio para pasar la inversión (que se cotiza en dólares, porque
 * los equipos son importados) a pesos, y poder compararla contra el ahorro
 * de la factura, que viene en pesos. De ahí sale el plazo de recupero.
 *
 * Se trae en vivo: en Argentina un valor escrito a mano en el código se
 * queda viejo en semanas, y el recupero se mueve en la misma proporción
 * que el dólar. Si la consulta falla, se usa el respaldo y la calculadora
 * sigue funcionando igual: la persona no se entera de nada.
 *
 * Cotización usada: dólar blue (venta), que es a la que se cotizan los
 * equipos importados.
 */

// Último valor conocido. Solo se usa si la API no responde.
export const TC_RESPALDO = 1675; // blue venta, 9/12/2026

const URL_COTIZACION = "https://dolarapi.com/v1/dolares/blue";

// Rango de cordura: si la API devuelve cualquier cosa, la ignoramos antes
// de que la calculadora muestre un disparate.
const TC_MIN = 500;
const TC_MAX = 20000;

export function useDolarBlue(): number {
  const [tc, setTc] = useState(TC_RESPALDO);

  useEffect(() => {
    let vigente = true;

    fetch(URL_COTIZACION)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("HTTP"))))
      .then((datos: { venta?: number }) => {
        const venta = Number(datos?.venta);
        if (vigente && venta >= TC_MIN && venta <= TC_MAX) setTc(venta);
      })
      .catch(() => {
        // Sin internet, API caída o bloqueada por una extensión.
        // Queda el respaldo.
      });

    return () => {
      vigente = false;
    };
  }, []);

  return tc;
}
