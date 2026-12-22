import type { Generico, Unidad } from "./api";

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

/** El número y su unidad, en gramos o mililitros si es menos de uno: 0,9 l → 900 ml */
function medida(cantidad: number, unidad: Unidad): [string, string] {
  if (cantidad < 1 && unidad === "kg") return [entero.format(cantidad * 1000), "g"];
  if (cantidad < 1 && unidad === "l") return [entero.format(cantidad * 1000), "ml"];
  return [hastaDosDecimales.format(cantidad), unidad === "unidad" ? "unidades" : unidad];
}

/** Peso de lo que se vende suelto: 500 g, 1,5 kg */
export const formatoPeso = (kg: number): string => medida(kg, "kg").join(" ");

/** Qué trae el envase: "900 ml", "350 a 930 ml", "paquete de 8 unidades". Si casi no varía, alcanza con uno. */
export function formatoEnvase(g: Pick<Generico, "envase_min" | "envase_max" | "unidad_base">): string {
  const { envase_min: min, envase_max: max, unidad_base: unidad } = g;
  if (unidad === "unidad" && max === 1) return "por unidad";
  const [desde, unidadDesde] = medida(min, unidad);
  const [hasta, unidadHasta] = medida(max, unidad);
  const paquete = min > 1 && (unidad === "unidad" || unidad === "m") ? "paquete de " : "";
  if (max <= min * 1.05) return `${paquete}${desde} ${unidadDesde}`;
  return `${paquete}${desde}${unidadDesde === unidadHasta ? "" : ` ${unidadDesde}`} a ${hasta} ${unidadHasta}`;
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
