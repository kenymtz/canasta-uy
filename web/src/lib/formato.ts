import type { Unidad } from "./api";

const numero = (decimales: number) =>
  new Intl.NumberFormat("es-UY", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });

const entero = numero(0);
const conCentesimos = numero(2);
const hastaDosDecimales = new Intl.NumberFormat("es-UY", { maximumFractionDigits: 2 });

/**
 * $ 1.480,50 o $ 79 si es un monto entero. Entre el signo y el número va un espacio que no
 * se corta ( ): así el "$" nunca queda solo al final de un renglón.
 */
export function formatoPlata(monto: number): string {
  const redondeado = Math.round(monto * 100) / 100;
  const formato = Number.isInteger(redondeado) ? entero : conCentesimos;
  return `$ ${formato.format(redondeado)}`;
}

/** 500 g, 1,5 kg, 900 ml, 2 l, 12 u, 120 m. */
export function formatoCantidad(cantidad: number, unidad: Unidad): string {
  if (unidad === "kg" && cantidad < 1) return `${entero.format(cantidad * 1000)} g`;
  if (unidad === "l" && cantidad < 1) return `${entero.format(cantidad * 1000)} ml`;
  return `${hastaDosDecimales.format(cantidad)} ${{ kg: "kg", l: "l", unidad: "u", m: "m" }[unidad]}`;
}

const unDecimal = new Intl.NumberFormat("es-UY", { maximumFractionDigits: 1 });

/** 5,8 km */
export const formatoKm = (km: number): string => `${unDecimal.format(km)} km`;

/** Quita tildes y mayúsculas para buscar: "azucar" encuentra "Azúcar". */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** "Papa Blanca,  1.0 kilogramos" → "Papa Blanca": el SIPC repite la cantidad al final. */
export function nombreProducto(nombre: string): string {
  return nombre.replace(/,\s+\d+(\.\d+)?\s+\p{L}+\s*$/u, "");
}

/** "2026-09-30" → "30/09/2026" */
export function formatoFecha(iso: string): string {
  return iso.split("-").reverse().join("/");
}

/** 1 producto, 5 productos */
export function contar(n: number, singular: string, plural = `${singular}s`): string {
  return `${entero.format(n)} ${n === 1 ? singular : plural}`;
}
