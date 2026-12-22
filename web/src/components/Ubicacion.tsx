import { type CSSProperties, useMemo } from "react";

import type { Ciudad } from "../lib/api";
import { formatoFecha } from "../lib/formato";
import { RADIO_MAXIMO, RADIO_MINIMO, useCanasta } from "../store/canasta";
import { campo } from "./estilos";
import { Estrella } from "./Estrella";
import { Foto } from "./Foto";

export const PUNTO_EN_EL_MAPA = "Punto en el mapa";

interface Props {
  /** Vacías mientras se descargan los datos: la portada ya se ve, con el lugar reservado */
  ciudades: Ciudad[];
  ultimoPrecio: string;
}

const alfabetico = (a: string, b: string) => a.localeCompare(b, "es");

// Cada producto con su altura en el estante, para que una manzana no mida lo mismo que una botella
const EN_EL_ESTANTE = [
  ["Yerba mate", "h-[88%]"],
  ["Aceite de girasol", "h-full"],
  ["Arvejas en conserva", "h-[50%]"],
  ["Pan de molde", "h-[84%]"],
  ["Gaseosa cola", "h-[92%]"],
  ["Manzana", "h-[34%]"],
  ["Cerveza", "h-[62%]"],
] as const;

/** La góndola de la portada, con el cartel de cuántos comercios se comparan. */
function Estante({ comercios }: { comercios: number }) {
  return (
    <div className="flex h-[clamp(8.5rem,22vh,13rem)] items-end justify-between border-b-8 border-botella px-5 lg:h-[min(14vw,20vh)] lg:border-b-12 lg:px-8">
      {EN_EL_ESTANTE.map(([nombre, alto], i) => (
        <Foto
          key={nombre}
          nombre={nombre}
          style={{ "--orden": i } as CSSProperties}
          className={`apoyar w-auto ${alto} ${i > 2 ? "max-md:hidden" : ""}`}
        />
      ))}
      <Estrella className={`pegar mb-3 size-19 shrink-0 rotate-8 text-manteca lg:mb-4 lg:size-[min(8.5vw,8rem)] ${comercios ? "" : "invisible"}`}>
        <p className="precio text-[26px] leading-none lg:text-[min(2.7vw,40px)]">{comercios}</p>
        <p className="text-[10px] leading-none font-bold lg:text-[min(0.95vw,14px)]">comercios</p>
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
      <div className="sobre-color flex shrink-0 grow flex-col justify-between gap-5 overflow-hidden bg-rosa pt-7 lg:pt-[4.5vh]">
        <div className="flex flex-col gap-4 px-5 lg:gap-6 lg:px-8">
          <h1 tabIndex={-1} className="titular text-[clamp(2.25rem,11.2vw,4rem)] outline-none lg:text-[clamp(3rem,min(5.6vw,8.5vh),6.5rem)]">
            ¿Dónde te sale más barata la compra?
          </h1>
          <p className="max-w-[40ch] text-[16px] leading-snug font-medium text-pretty lg:text-[19px]">
            Armá tu canasta y te decimos en qué comercio cerca tuyo pagás menos. Precios oficiales{" "}
            {/* Mientras carga, una fecha invisible guarda el lugar: el texto no salta */}
            <span className={ultimoPrecio ? "" : "invisible"}>al {formatoFecha(ultimoPrecio || "0000-00-00")}.</span>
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
              {ubicacion && !departamentos.includes(departamento) && <option>{departamento}</option>}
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
                {/* Un punto tocado en el mapa, o la ciudad guardada mientras llega la lista */}
                {!ciudadesDelDepto.some((c) => c.ciudad === ubicacion.ciudad) && <option>{ubicacion.ciudad}</option>}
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
