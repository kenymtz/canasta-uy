import type { ReactNode } from "react";

import { buscarEnvase, type Envase as DatosEnvase, type Forma, GENERICO } from "../lib/envases";

// Dibujos propios, de colores planos. Todos entran en 64 × 80 y se apoyan en el borde de abajo:
// puestos en fila, quedan parados en el mismo estante.

const OSCURO = "#12261f";
const HOJA = "#1f8a4c";

const DIBUJOS: Record<Forma, (e: DatosEnvase) => ReactNode> = {
  botella: ({ a, b }) => (
    <>
      <path d="M26 3h12v8H26z" fill={b} />
      <path d="M27 13h10v7c0 6 12 8 12 19v35a6 6 0 0 1-6 6H21a6 6 0 0 1-6-6V39c0-11 12-13 12-19z" fill={a} />
      <path d="M15 43h34v22H15z" fill={b} />
      <circle cx="32" cy="54" r="6" fill={a} />
    </>
  ),
  vino: ({ a, b }) => (
    <>
      <path d="M27 2h10v24c0 7 9 9 9 19v29a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V45c0-10 9-12 9-19z" fill={a} />
      <path d="M27 2h10v12H27zM18 47h28v20H18z" fill={b} />
      <path d="M23 53h18v3H23zm0 6h11v3H23z" fill={a} />
    </>
  ),
  bidon: ({ a, b }) => (
    <>
      <path d="M25 2h14v8H25z" fill={b} />
      <path d="M26 12h12c1 8 18 7 18 19v42a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7V31c0-12 17-11 18-19z" fill={a} />
      <path d="M8 40h48v22H8z" fill={b} />
      <path d="M32 43c5 6 6 8 6 10a6 6 0 0 1-12 0c0-2 1-4 6-10z" fill={a} />
    </>
  ),
  lata: ({ a, b }) => (
    <>
      <path d="M10 26h44v50a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill={a} />
      <path d="M12 21h40a2 2 0 0 1 2 2v6H10v-6a2 2 0 0 1 2-2z" fill={OSCURO} />
      <path d="M10 40h44v26H10z" fill={b} />
      <circle cx="23" cy="53" r="6" fill={a} />
      <circle cx="35" cy="57" r="5" fill={a} />
      <circle cx="42" cy="48" r="5" fill={a} />
    </>
  ),
  bolsa: ({ a, b }) => (
    <>
      <path d="M10 8l4 3.5 4.5-3.5 4.5 3.5 4.5-3.5 4.5 3.5 4.5-3.5 4.5 3.5 4.5-3.5 4.5 3.5 4-3.5v12H10z" fill={b} />
      <path d="M10 18h44c-2 6 3 12 3 22v36a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V40c0-10 5-16 3-22z" fill={a} />
      <path d="M7 56a25 25 0 0 1 50 0v7H7z" fill={b} />
      <circle cx="32" cy="52" r="9" fill={a} />
    </>
  ),
  caja: ({ a, b }) => (
    <>
      <path d="M8 24h40v56H8z" fill={a} />
      <path d="M48 24l9 6v44l-9 6z" fill={OSCURO} />
      <path d="M8 36h40v18H8z" fill={b} />
      <path d="M14 42h22v6H14zM14 62h14v5H14z" fill={a} />
      <path d="M14 62h14v5H14z" fill={b} />
    </>
  ),
  carton: ({ a, b }) => (
    <>
      <path d="M17 6h30v8H17z" fill={b} />
      <path d="M17 14h30l6 14v52H11V28z" fill={a} />
      <path d="M11 28h42v5H11z" fill={b} />
      <circle cx="32" cy="55" r="13" fill={b} />
      <circle cx="32" cy="55" r="7" fill={a} />
    </>
  ),
  frasco: ({ a, b }) => (
    <>
      <path d="M18 14h28v12H18z" fill={b} />
      <path d="M18 28h28c6 2 8 6 8 12v33a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7V40c0-6 2-10 8-12z" fill={a} />
      <path d="M10 44h44v20H10z" fill={b} />
      <path d="M17 50h30v3H17zm0 6h18v3H17z" fill={a} />
    </>
  ),
  pote: ({ a, b }) => (
    <>
      <path d="M6 34h52v9H6z" fill={b} stroke={OSCURO} strokeOpacity=".12" />
      <path d="M9 43h46l-5 33a5 5 0 0 1-5 4H19a5 5 0 0 1-5-4z" fill={a} />
      <path d="M11.7 58c7-7 13 5 20 0s13-5 20.6 0l-1.5 10H13.200z" fill={b} />
    </>
  ),
  pomo: ({ a, b }) => (
    <>
      <path d="M12 8h40v7H12z" fill={b} stroke={OSCURO} strokeOpacity=".12" />
      <path d="M12 15h40l-6 51H18z" fill={a} />
      <path d="M20 68h24v12H20z" fill={b === "#fff4dc" ? OSCURO : b} />
      <path d="M22 26l20 0-3 26H25z" fill={b} />
    </>
  ),
  aerosol: ({ a, b }) => (
    <>
      <path d="M25 4h14v10H25z" fill={OSCURO} />
      <path d="M22 14h20c4 2 5 5 5 9H17c0-4 1-7 5-9z" fill={b} />
      <path d="M17 25h30v50a5 5 0 0 1-5 5H22a5 5 0 0 1-5-5z" fill={a} />
      <path d="M17 60l30-20v14L17 74z" fill={b} />
    </>
  ),
  barra: ({ a, b }) => (
    <>
      <path d="M4 52l10-10h48v26L52 80H4z" fill={a} />
      <path d="M4 52h48v28H4z" fill={a} />
      <path d="M52 52l10-10v26L52 80z" fill={OSCURO} fillOpacity=".28" />
      <path d="M14 59h28v14H14z" fill={b} />
      <path d="M19 64h18v4H19z" fill={a} />
    </>
  ),
  paquete: ({ a, b }) => (
    <>
      <path d="M8 22l4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4v58H8z" fill={a} />
      <path d="M8 40h48v24H8z" fill={b} />
      <path d="M32 60c-9-5-11-9-9-13s7-3 9 0c2-3 7-4 9 0s0 8-9 13z" fill={a} />
    </>
  ),
  rollo: ({ a, b }) => (
    <>
      <path d="M10 34h36v46H10z" fill={a} stroke={OSCURO} strokeOpacity=".12" />
      <path d="M46 34h10v40l-3.3-3-3.3 3L46 71z" fill={b} />
      <path d="M10 60h36v7H10z" fill={b} />
      <ellipse cx="28" cy="34" rx="18" ry="9" fill={b} />
      <ellipse cx="28" cy="34" rx="7" ry="3.5" fill={OSCURO} />
    </>
  ),
  bandeja: ({ a, b }) => (
    <>
      <path d="M4 58h56l-5 22H9z" fill={OSCURO} />
      <path d="M8 58c0-9 5-14 11-12 3-9 13-9 16-2 8-4 14 0 14 5 5 0 8 4 7 9z" fill={a} />
      <path d="M15 53q4-4 7 0m4-7q4-4 7 1m4 5q4-4 7 0" fill="none" stroke={b} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  bife: ({ a, b }) => (
    <>
      <path d="M6 60c-3-15 9-32 29-31 17 1 27 13 24 27-3 13-12 9-20 15-7 6-29 14-33-11z" fill={b} />
      <path d="M12 60c-3-12 7-25 23-25 13 0 21 9 19 19-2 9-11 7-18 12-6 5-21 9-24-6z" fill={a} />
      <circle cx="25" cy="55" r="7" fill={b} />
      <circle cx="25" cy="55" r="3" fill={a} />
      <path d="M36 43c5 0 9 3 9 7" fill="none" stroke={b} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  chorizo: ({ a, b }) => (
    <>
      <path d="M14 38c2 14 18 22 36 16" fill="none" stroke={a} strokeWidth="17" strokeLinecap="round" />
      <path d="M12 66c12 8 28 8 40 3" fill="none" stroke={a} strokeWidth="17" strokeLinecap="round" />
      <path d="M20 45l7-5m1 12l5-7m4 11l3-8M20 73l3-7m8 9v-8m11 6l-2-7" stroke={b} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  fiambre: ({ a, b }) => (
    <>
      <circle cx="38" cy="50" r="23" fill={b} />
      <circle cx="38" cy="50" r="19" fill={a} />
      <circle cx="26" cy="57" r="23" fill={b} />
      <circle cx="26" cy="57" r="19" fill={a} />
      <g fill={b}>
        <circle cx="20" cy="50" r="3" />
        <circle cx="31" cy="54" r="2.5" />
        <circle cx="22" cy="64" r="2.5" />
        <circle cx="33" cy="66" r="3" />
      </g>
    </>
  ),
  hamburguesa: ({ a, b }) => (
    <>
      <path d="M6 48c0-14 11-22 26-22s26 8 26 22z" fill={b} />
      <path d="M4 50h56l-6 7-6-5-6 5-6-5-6 5-6-5-6 5z" fill={HOJA} />
      <path d="M7 57h50v9H7z" fill={a} />
      <path d="M7 68h50v4a8 8 0 0 1-8 8H15a8 8 0 0 1-8-8z" fill={b} />
      <path d="M22 36h5m6-3h5m3 7h5" stroke="#fff4dc" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  pescado: ({ a, b }) => (
    <>
      <path d="M44 56l16-14v32z" fill={b} />
      <path d="M3 58c10-22 34-24 46-2-10 24-36 24-46 2z" fill={a} />
      <path d="M22 42c5 9 5 21 0 31" fill="none" stroke={b} strokeWidth="3" />
      <circle cx="13" cy="54" r="3" fill={OSCURO} />
      <path d="M31 51q4 5 0 10m8-9q3 4 0 8" fill="none" stroke={b} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  pollo: ({ a, b }) => (
    <>
      <path d="M46 40l9-12" stroke={b} strokeWidth="7" strokeLinecap="round" />
      <circle cx="53" cy="24" r="4.5" fill={b} />
      <circle cx="59" cy="29" r="4.5" fill={b} />
      <path d="M8 66c-4-20 14-36 33-31 15 4 18 22 7 34-9 9-34 14-40-3z" fill={a} />
      <path d="M22 56c4-8 14-9 19-2 2 8-3 13-12 12" fill="none" stroke={b} strokeWidth="4" strokeLinecap="round" />
      <path d="M4 72h56v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill={OSCURO} />
    </>
  ),
  huevos: ({ a, b }) => (
    <>
      <path d="M7 60c0-12 5-20 10-20s10 8 10 20zm15 0c0-13 5-22 10-22s10 9 10 22zm15 0c0-12 5-20 10-20s10 8 10 20z" fill={b} stroke={OSCURO} strokeOpacity=".12" />
      <path d="M3 58h58l-5 22H8z" fill={a} />
      <path d="M3 58h58l-2 8H5z" fill={OSCURO} fillOpacity=".16" />
    </>
  ),
  flauta: ({ a, b }) => (
    <>
      <path d="M14 70L50 18" stroke={a} strokeWidth="19" strokeLinecap="round" />
      <path d="M13 56l12 3m-3-16l12 3m-3-16l12 3" stroke={b} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  fruta: ({ a, b }) => (
    <>
      <circle cx="32" cy="55" r="25" fill={a} />
      <path d="M32 32V20" stroke={OSCURO} strokeWidth="4" strokeLinecap="round" />
      <path d="M33 29c2-9 10-13 20-11-1 9-9 14-20 11z" fill={b} />
      <path d="M15 56c0-7 4-12 9-14" fill="none" stroke="#fff4dc" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  banana: ({ a, b }) => (
    <>
      <path d="M44 14c3 26-8 44-34 50-5 2-5 8 0 10 32 8 54-22 44-60z" fill={a} />
      <path d="M44 6h9l2 10H44z" fill={b} />
      <path d="M49 22c3 24-9 41-33 47" fill="none" stroke={b} strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  papa: ({ a, b }) => (
    <>
      <path d="M30 42c10-8 26-3 29 11s-6 27-19 27c-14 0-20-29-10-38z" fill={a} />
      <path d="M5 62c-2-14 10-22 22-19 13 3 20 15 14 27-3 6-7 10-17 10-11 0-17-8-19-18z" fill={a} stroke="#fff4dc" strokeWidth="2.5" />
      <g fill={b}>
        <circle cx="17" cy="57" r="2" />
        <circle cx="27" cy="67" r="2" />
        <circle cx="29" cy="54" r="2" />
        <circle cx="50" cy="55" r="2" />
      </g>
    </>
  ),
  lechuga: ({ a, b }) => (
    <>
      <path d="M32 80C10 80 2 64 6 52c-3-9 4-17 11-16 2-10 11-14 17-9 8-3 15 3 14 11 9 1 13 9 9 16 4 14-5 26-25 26z" fill={a} />
      <path d="M32 78V44m0 28L18 56m14 6l12-14" fill="none" stroke={b} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  zapallo: ({ a, b }) => (
    <>
      <path d="M28 36c0-8 2-12 9-15l4 5c-4 2-4 5-4 10z" fill={b} />
      <ellipse cx="17" cy="57" rx="14" ry="22" fill={a} />
      <ellipse cx="47" cy="57" rx="14" ry="22" fill={a} />
      <ellipse cx="32" cy="57" rx="14" ry="23" fill={a} stroke="#fff4dc" strokeWidth="2.5" />
    </>
  ),
  afeitadora: ({ a, b }) => (
    <>
      <path d="M12 8h40v18H12z" fill={a} />
      <path d="M16 13h32v3H16zm0 6h32v3H16z" fill={b} />
      <path d="M27 26h10l3 48a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" fill={a} />
      <path d="M28 44h8m-8.5 8h9m-9 8h9.5" stroke={b} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
};

/** El dibujo de un producto. Es decorativo: el nombre siempre va escrito al lado. */
export function Envase({ nombre, className }: { nombre: string; className?: string }) {
  const datos = buscarEnvase(nombre) ?? GENERICO;
  return (
    <svg viewBox="0 0 64 80" className={className} aria-hidden>
      {DIBUJOS[datos.forma](datos)}
    </svg>
  );
}
