// Clases que se repiten en varios componentes. Un solo lugar: si cambia el botón, cambia en toda la web.

const boton =
  "presionable inline-flex items-center justify-center gap-2 rounded-lg font-bold disabled:cursor-not-allowed disabled:opacity-40";

export const botonPrincipal = `${boton} h-12 bg-tomate px-5 text-[16px] text-white hover:bg-tomate-fuerte`;
export const botonSecundario = `${boton} h-11 border-2 border-tinta px-4 text-[14px] hover:bg-tinta hover:text-panel`;
export const botonPeligro = `${boton} h-10 bg-alerta px-4 text-[14px] text-panel`;
export const botonTexto = `${boton} h-10 px-2 text-[14px] text-tinta-suave hover:text-tinta`;

export const campo =
  "h-12 w-full rounded-lg border-2 border-linea bg-panel px-3 text-[16px] text-tinta hover:border-tinta-suave focus-visible:border-tinta";

export const enlace = "font-bold text-tinta underline underline-offset-4";
