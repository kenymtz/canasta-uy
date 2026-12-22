import { type CSSProperties, useMemo } from "react";

import type { Ciudad } from "../lib/api";
import { formatoFecha } from "../lib/formato";
import { RADIO_MAXIMO, RADIO_MINIMO, useCanasta } from "../store/canasta";
import { Envase } from "./Envase";
import { campo } from "./estilos";
import { Estrella } from "./Estrella";

export const PUNTO_EN_EL_MAPA = "Punto en el mapa";

interface Props {
  ciudades: Ciudad[];
  ultimoPrecio: string;
}

const alfabetico = (a: string, b: string) => a.localeCompare(b, "es");

const EN_EL_ESTANTE = [
  "Yerba mate",
  "Aceite de girasol",
  "Huevos",
  "Fideos semolados",
  "Vino tinto",
  "Banana",
  "Detergente para vajilla",
  "Café molido",
  "Tomate",
];

/** La góndola de la portada, con el cartel de cuántos comercios se comparan. */
function Estante({ comercios }: { comercios: number }) {
  return (
    <div className="relative flex items-end justify-between border-b-8 border-botella px-5 lg:border-b-12 lg:px-8">
      {EN_EL_ESTANTE.map((nombre, i) => (
        <div
          key={nombre}
          style={{ "--orden": i } as CSSProperties}
          className={`apoyar w-[14%] lg:w-[9.5%] ${i > 4 ? "max-lg:hidden" : ""}`}
        >
          <Envase nombre={nombre} className="block w-full" />
        </div>
      ))}
      <Estrella className="pegar mb-3 size-19 rotate-8 text-manteca lg:mb-4 lg:size-32">
        <p className="precio text-[26px] leading-none lg:text-[40px]">{comercios}</p>
        <p className="text-[10px] leading-none font-bold lg:text-[14px]">comercios</p>
      </Estrella>
    </div>
  );
}

/** Paso 1: la portada y dónde estás. */
export function Ubicacion({ ciudades, ultimoPrecio }: Props) {
  const { ubicacion, radioKm, elegirUbicacion, setRadio } = useCanasta();
  const departamentos = useMemo(() => [...new Set(ciudades.map((c) => c.departamento))].sort(alfabetico), [ciudades]);
  const comercios = useMemo(() => ciudades.reduce((total, c) => total + c.comercios, 0), [ciudades]);
  const departamento = ubicacion?.departamento ?? "";
  const ciudadesDelDepto = ciudades
    .filter((c) => c.departamento === departamento)
    .sort((a, b) => alfabetico(a.ciudad, b.ciudad));

  function elegir(c: Ciudad | undefined) {
    if (c) elegirUbicacion({ departamento: c.departamento, ciudad: c.ciudad, lat: c.lat, lon: c.lon });
  }

  function elegirDepartamento(depto: string) {
    // Al cambiar de departamento, va a su ciudad con más comercios
    elegir(ciudades.filter((c) => c.departamento === depto).sort((a, b) => b.comercios - a.comercios)[0]);
  }

  return (
    <>
      <div className="sobre-color flex shrink-0 grow flex-col justify-between gap-6 overflow-hidden bg-rosa pt-8 lg:pt-[5.5vh]">
        <div className="flex flex-col gap-4 px-5 lg:gap-6 lg:px-8">
          <h1 tabIndex={-1} className="titular text-[clamp(2.25rem,11.2vw,4rem)] outline-none lg:text-[clamp(3rem,min(5.6vw,8.5vh),6.5rem)]">
            ¿Dónde te sale más barata la compra?
          </h1>
          <p className="max-w-[40ch] text-[16px] leading-snug font-medium text-pretty lg:text-[19px]">
            Armá tu canasta y te decimos en qué comercio cerca tuyo pagás menos. Precios oficiales al{" "}
            {formatoFecha(ultimoPrecio)}.
          </p>
        </div>
        <Estante comercios={comercios} />
      </div>

      <section aria-labelledby="titulo-donde" className="flex shrink-0 flex-col gap-4 px-5 py-6 lg:px-8">
        <h2 id="titulo-donde" className="subtitulo">
          Elegí tu ciudad o tocá el mapa
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-[14px] font-bold">
            Departamento
            <select className={campo} value={departamento} onChange={(e) => elegirDepartamento(e.target.value)}>
              <option value="" disabled>
                Elegí uno
              </option>
              {departamentos.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>

          {ubicacion && (
            <label className="aparecer flex flex-col gap-1.5 text-[14px] font-bold">
              Ciudad
              <select
                className={campo}
                value={ubicacion.ciudad}
                onChange={(e) => elegir(ciudadesDelDepto.find((c) => c.ciudad === e.target.value))}
              >
                {ubicacion.ciudad === PUNTO_EN_EL_MAPA && <option>{PUNTO_EN_EL_MAPA}</option>}
                {ciudadesDelDepto.map((c) => (
                  <option key={c.ciudad}>{c.ciudad}</option>
                ))}
              </select>
            </label>
          )}

          {ubicacion && (
            <label className="aparecer flex flex-col gap-1.5 text-[14px] font-bold">
              <span className="flex justify-between gap-2">
                Hasta dónde te movés
                <span className="numeros">{radioKm} km</span>
              </span>
              <input
                type="range"
                min={RADIO_MINIMO}
                max={RADIO_MAXIMO}
                value={radioKm}
                onChange={(e) => setRadio(Number(e.target.value))}
                className="h-12 w-full accent-tomate"
              />
            </label>
          )}
        </div>
      </section>
    </>
  );
}
