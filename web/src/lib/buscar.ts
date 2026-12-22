import type { Generico } from "./api";
import { normalizar } from "./formato";
import { SINONIMOS } from "./sinonimos";

export interface Busqueda {
  encontrados: Generico[];
  /** Por qué aparecieron, para explicarlo cuando el nombre no es el que se escribió */
  por: "nombre" | "otro nombre" | "marca" | "parecido";
}

const SOBRAN = new Set(["de", "del", "la", "el", "los", "las", "para", "en", "y"]);

/** Las palabras sin tildes ni mayúsculas. La ñ se queda: "pañ" son los pañales, no el pan. */
const enPalabras = (texto = ""): string[] =>
  texto.normalize("NFC").split(/ñ/i).map(normalizar).join("ñ").match(/[a-zñ0-9]+/g) ?? [];
const utiles = (texto?: string): string[] => enPalabras(texto).filter((p) => !SOBRAN.has(p));

type Compara = (buscada: string, palabra: string) => boolean;

/** La misma palabra, en singular o en plural */
const igual: Compara = (a, b) => a === b || a === `${b}s` || a === `${b}es` || b === `${a}s` || b === `${a}es`;
const empieza: Compara = (a, b) => igual(a, b) || b.startsWith(a);
/** Un error de tipeo (dos en las palabras largas): "yerva", "asucar" */
const parecida: Compara = (a, b) =>
  empieza(a, b) || (a.length >= 5 && errores(a, b) <= (a.length >= 8 && a[0] === b[0] ? 2 : 1));

/** Cuántas letras hay que cambiar, sacar o agregar para ir de una palabra a la otra (Levenshtein) */
function errores(a: string, b: string): number {
  let fila = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nueva = [i];
    for (let j = 1; j <= b.length; j++) {
      nueva[j] = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    fila = nueva;
  }
  return fila[b.length];
}

const FUENTES: Busqueda["por"][] = ["nombre", "otro nombre", "marca"];
const textosDe = (g: Generico) => [g.nombre, SINONIMOS[g.nombre]?.otros, SINONIMOS[g.nombre]?.marcas];

/** Productos que tienen todas las palabras. Primero por nombre, y con la palabra lo más adelante posible. */
function conTodas(genericos: Generico[], buscadas: string[], compara: Compara, textos: (g: Generico) => (string | undefined)[]) {
  return genericos
    .flatMap((g) => {
      const fuentes = textos(g).map(utiles);
      let puntos = 0;
      let peor = 0;
      for (const buscada of buscadas) {
        // Quien no usa la ñ también encuentra: "panales" → pañales
        const coincide = (p: string) => compara(buscada, buscada.includes("ñ") ? p : p.replaceAll("ñ", "n"));
        const fuente = fuentes.findIndex((palabras) => palabras.some(coincide));
        if (fuente < 0) return [];
        puntos += fuente * 100 + fuentes[fuente].findIndex(coincide);
        peor = Math.max(peor, fuente);
      }
      return [{ g, puntos, peor }];
    })
    .sort((a, b) => a.puntos - b.puntos);
}

/**
 * Busca como habla la gente: por nombre, sinónimo o marca. Va de lo más exacto a lo más flexible y se
 * queda con lo primero que encuentra: "pan" trae los panes y no los pañales, "te" trae el té y no el aceite.
 */
export function buscarProductos(genericos: Generico[], texto: string): Busqueda {
  const importantes = utiles(texto);
  const buscadas = importantes.length > 0 ? importantes : enPalabras(texto); // "la" puede ser el principio de algo
  if (buscadas.length === 0) return { encontrados: [], por: "nombre" };

  // Con una o dos letras solo se mira el nombre: por sinónimo o marca aparecería casi todo
  const cortas = buscadas.every((p) => p.length < 3);
  for (const compara of [igual, empieza]) {
    const hallados = conTodas(genericos, buscadas, compara, cortas ? (g) => [g.nombre] : textosDe);
    if (hallados.length > 0) {
      return { encontrados: hallados.map((h) => h.g), por: FUENTES[Math.min(...hallados.map((h) => h.peor))] };
    }
  }

  const deCategoria = conTodas(genericos, buscadas, empieza, (g) => [g.categoria]);
  if (deCategoria.length > 0) return { encontrados: deCategoria.map((h) => h.g), por: "nombre" };

  // Con un error de tipeo o, si no, lo que coincide con la primera palabra: "aceite de oliva" → los aceites
  let hallados = conTodas(genericos, buscadas, parecida, textosDe);
  if (hallados.length === 0) hallados = conTodas(genericos, buscadas.slice(0, 1), igual, textosDe);
  return { encontrados: hallados.map((h) => h.g), por: "parecido" };
}

const soloLetras = (texto: string | null): string => normalizar(texto ?? "").replace(/[^a-z0-9]/g, "");

/** ¿Es este comercio? Mira cada dato sin tildes, espacios ni signos: "tata" encuentra "Ta - Ta". */
export function esComercio(texto: string, ...datos: (string | null)[]): boolean {
  return datos.some((dato) => soloLetras(dato).includes(soloLetras(texto)));
}
