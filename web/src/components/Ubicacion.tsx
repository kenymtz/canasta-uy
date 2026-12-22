import { useMemo } from "react";

import type { Ciudad } from "../lib/api";
import { contar, formatoFecha } from "../lib/formato";
import { RADIO_MAXIMO, RADIO_MINIMO, useCanasta } from "../store/canasta";
import { campo } from "./estilos";

export const PUNTO_EN_EL_MAPA = "Punto en el mapa";

interface Props {
  ciudades: Ciudad[];
  ultimoPrecio: string;
}

const alfabetico = (a: string, b: string) => a.localeCompare(b, "es");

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
      <div className="sobre-amarillo flex flex-col gap-5 px-5 pt-8 pb-7 lg:px-8 lg:pt-12 lg:pb-9">
        <h1 tabIndex={-1} className="titular text-[clamp(2.75rem,13vw,4.25rem)] outline-none">
          ¿Dónde te sale más barata la compra?
        </h1>
        <p className="max-w-[38ch] text-[16px] leading-snug">
          Armá tu canasta y te decimos en qué comercio cerca tuyo pagás menos. Precios oficiales de{" "}
          {contar(comercios, "comercio")} al {formatoFecha(ultimoPrecio)}.
        </p>
      </div>

      <section aria-labelledby="titulo-donde" className="flex flex-col gap-5 px-5 py-7 lg:px-8">
        <div className="flex flex-col gap-1">
          <h2 id="titulo-donde" className="text-[22px] font-semibold tracking-[-0.03em]">
            Dónde estás
          </h2>
          <p className="text-[15px] text-tinta-suave">Elegí tu ciudad o tocá el mapa.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-[14px] font-medium">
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
            <label className="aparecer flex flex-col gap-1.5 text-[14px] font-medium">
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
        </div>

        {ubicacion && (
          <label className="aparecer flex flex-col gap-1 text-[14px] font-medium">
            <span className="flex justify-between">
              Hasta dónde te movés
              <span className="numeros">{radioKm} km</span>
            </span>
            <input
              type="range"
              min={RADIO_MINIMO}
              max={RADIO_MAXIMO}
              value={radioKm}
              onChange={(e) => setRadio(Number(e.target.value))}
              className="h-11 w-full accent-tinta"
            />
          </label>
        )}
      </section>
    </>
  );
}
