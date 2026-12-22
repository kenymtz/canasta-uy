import { normalizar } from "./formato";

/** La foto de un producto se llama como el producto: "Té negro en saquitos" → te-negro-en-saquitos.webp */
export const rutaFoto = (nombre: string): string =>
  `${import.meta.env.BASE_URL}productos/${normalizar(nombre).replace(/[^a-z0-9]+/g, "-")}.webp`;

// Fondo de cada categoría: el que mejor despega sus fotos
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
