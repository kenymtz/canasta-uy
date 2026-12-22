import { normalizar } from "./formato";

// Qué dibujo le toca a cada producto: una forma (components/Envase.tsx) y dos colores.
// Se busca por palabra y no por nombre exacto: así, un producto nuevo del SIPC como "Arroz
// integral" ya sale dibujado.

const tomate = "#e23a1c";
const rosa = "#ff9cc0";
const vino = "#7a1230";
const naranja = "#ff8a2b";
const amarillo = "#ffc93c";
const crema = "#fff4dc";
const pan = "#e0a052";
const marron = "#7b4326";
const verde = "#1f8a4c";
const hoja = "#8ccb5e";
const celeste = "#7fc4f5";
const azul = "#1f4fd8";
const tinta = "#12261f";

export type Forma =
  | "aerosol" | "afeitadora" | "banana" | "bandeja" | "barra" | "bidon" | "bife" | "bolsa" | "botella" | "caja"
  | "carton" | "chorizo" | "fiambre" | "flauta" | "frasco" | "fruta" | "hamburguesa" | "huevos" | "lata" | "lechuga"
  | "papa" | "paquete" | "pescado" | "pollo" | "pote" | "pomo" | "rollo" | "vino" | "zapallo";

export interface Envase {
  forma: Forma;
  /** Color principal y color de la etiqueta */
  a: string;
  b: string;
}

// Gana la primera que coincide: las más específicas van antes ("pan flauta" antes que "pan")
const REGLAS: Array<[palabras: RegExp, forma: Forma, a: string, b: string]> = [
  [/aceite de girasol/, "botella", amarillo, tomate],
  [/aceite de maiz/, "botella", amarillo, verde],
  [/aceite/, "botella", amarillo, azul],
  [/arroz/, "bolsa", celeste, crema],
  [/arveja/, "lata", verde, crema],
  [/azucar/, "bolsa", vino, rosa],
  [/cafe/, "bolsa", marron, amarillo],
  [/cocoa/, "lata", marron, rosa],
  [/membrillo/, "barra", tomate, amarillo],
  [/dulce de leche/, "pote", marron, crema],
  [/fideos al huevo/, "bolsa", amarillo, tomate],
  [/fideos/, "bolsa", tomate, amarillo],
  [/galletitas/, "paquete", naranja, crema],
  [/harina de maiz/, "bolsa", amarillo, verde],
  [/harina de trigo 0000/, "bolsa", crema, azul],
  [/harina/, "bolsa", crema, tomate],
  [/mayonesa/, "frasco", crema, azul],
  [/mermelada/, "frasco", naranja, crema],
  [/flauta/, "flauta", pan, crema],
  [/^pan /, "paquete", pan, crema],
  [/pulpa/, "carton", tomate, crema],
  [/^sal /, "bolsa", azul, crema],
  [/^te /, "caja", vino, amarillo],
  [/yerba/, "bolsa", verde, amarillo],
  [/agua con gas/, "botella", celeste, verde],
  [/bidon/, "bidon", celeste, azul],
  [/agua/, "botella", celeste, azul],
  [/cerveza/, "vino", marron, amarillo],
  [/gaseosa/, "botella", marron, tomate],
  [/vino/, "vino", vino, crema],
  [/picada/, "bandeja", tomate, rosa],
  [/chorizo/, "chorizo", tomate, vino],
  [/frankfurter/, "chorizo", naranja, tomate],
  [/hamburguesa/, "hamburguesa", marron, pan],
  [/jamon/, "fiambre", rosa, crema],
  [/leonesa/, "fiambre", tomate, rosa],
  [/pescado/, "pescado", celeste, azul],
  [/pollo/, "pollo", pan, crema],
  [/vacun|peceto|carne/, "bife", tomate, crema],
  [/alcohol en gel/, "pomo", celeste, crema],
  [/alcohol/, "botella", crema, celeste],
  [/algodon/, "rollo", crema, celeste],
  [/curita/, "caja", pan, tomate],
  [/gasa/, "rollo", crema, verde],
  [/solar/, "pomo", naranja, amarillo],
  [/repelente en aerosol/, "aerosol", verde, naranja],
  [/repelente/, "pomo", verde, naranja],
  [/banana/, "banana", amarillo, marron],
  [/manzana/, "fruta", tomate, hoja],
  [/naranja/, "fruta", naranja, verde],
  [/tomate/, "fruta", tomate, verde],
  [/afeitadora/, "afeitadora", azul, celeste],
  [/champu/, "frasco", rosa, vino],
  [/crema facial/, "pote", rosa, crema],
  [/desodorante/, "aerosol", azul, celeste],
  [/jabon en polvo/, "caja", azul, naranja],
  [/jabon en barra/, "barra", celeste, crema],
  [/glicerina/, "barra", naranja, crema],
  [/jabon/, "barra", rosa, crema],
  [/panales para adultos/, "paquete", azul, crema],
  [/panales/, "paquete", celeste, crema],
  [/papel higienico/, "rollo", crema, rosa],
  [/pasta dental/, "pomo", tomate, crema],
  [/perfume/, "frasco", vino, rosa],
  [/talco/, "frasco", celeste, crema],
  [/toallitas/, "paquete", rosa, crema],
  [/helado/, "pote", rosa, vino],
  [/huevo/, "huevos", pan, crema],
  [/manteca/, "barra", amarillo, azul],
  [/margarina/, "pote", amarillo, verde],
  [/queso/, "bolsa", naranja, crema],
  [/yogur/, "pote", crema, tomate],
  [/leche/, "carton", crema, azul],
  [/detergente/, "botella", hoja, naranja],
  [/hipoclorito/, "botella", crema, azul],
  [/cinta/, "rollo", amarillo, naranja],
  [/tinta/, "frasco", tinta, celeste],
  [/lechuga/, "lechuga", hoja, verde],
  [/papa/, "papa", pan, marron],
  [/zapallo/, "zapallo", naranja, verde],
];

/** El dibujo del producto, o null si ninguna regla lo reconoce. */
export function buscarEnvase(nombre: string): Envase | null {
  const texto = normalizar(nombre);
  const regla = REGLAS.find(([palabras]) => palabras.test(texto));
  return regla ? { forma: regla[1], a: regla[2], b: regla[3] } : null;
}

// Fondo de cada categoría: el que mejor despega sus dibujos
const FONDOS: Record<string, string> = {
  Almacén: "bg-rosa",
  Bebidas: "bg-manteca",
  "Carnes y fiambres": "bg-celeste",
  "Farmacia y cuidado": "bg-menta",
  Frutas: "bg-celeste",
  "Higiene personal": "bg-manteca",
  "Lácteos y huevos": "bg-celeste",
  Limpieza: "bg-rosa",
  "Útiles escolares": "bg-menta",
  Verduras: "bg-rosa",
};

export const fondoDe = (categoria: string | undefined): string => FONDOS[categoria ?? ""] ?? "bg-manteca";

export const GENERICO: Envase = { forma: "bolsa", a: rosa, b: crema };
