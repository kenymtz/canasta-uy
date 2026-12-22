import type { Generico } from "./api";

/** Cuánto suma cada toque en "+": un envase, o medio kilo en lo que se vende suelto. */
export const paso = (g: Generico): number => (g.se_vende_suelto ? 0.5 : 1);

/** Con cuánto arranca. Un pollo entero pesa unos 2 kg: nadie lleva medio kilo. */
export const cantidadInicial = (g: Generico): number => (g.nombre === "Pollo entero" ? 2 : paso(g));
