// Qué parte de la web se ve. Va en la dirección (canastauy.pages.dev/#canasta): así el botón
// "atrás" del teléfono vuelve al paso anterior en lugar de salir de la página.

export const VISTAS = ["donde", "canasta", "precios", "compras"] as const;
export type Vista = (typeof VISTAS)[number];

export function vistaDelHash(hash: string): Vista | null {
  return VISTAS.find((v) => `#${v}` === hash) ?? null;
}

/** Al abrir la web sin un paso en la dirección, se arranca por lo primero que falta. */
export function vistaInicial(entrada: {
  hash: string;
  search: string;
  hayUbicacion: boolean;
  hayProductos: boolean;
}): Vista {
  const pedida = vistaDelHash(entrada.hash);
  if (pedida) return pedida;
  // Google devuelve a la web con ?code=...: quien inició sesión estaba en Mis compras
  if (new URLSearchParams(entrada.search).has("code")) return "compras";
  if (!entrada.hayUbicacion) return "donde";
  return entrada.hayProductos ? "precios" : "canasta";
}
