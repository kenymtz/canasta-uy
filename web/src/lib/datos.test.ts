// Controla los datos publicados: si la actualización mensual trae algo roto, no se publica.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { Ciudad } from "./api";
import { type ComercioBase, comerciosCercanos, type DatosPrecios } from "./cotizar";

const leer = <T>(archivo: string): T => JSON.parse(readFileSync(`public/datos/${archivo}`, "utf8")) as T;
const { ciudades, comercios } = leer<{ ciudades: Ciudad[]; comercios: ComercioBase[] }>("base.json");
const conPrecios = new Set(leer<DatosPrecios>("precios.json").precios.map(([comercio]) => comercio));

it("cada ciudad cuenta solo los comercios que tienen precios", () => {
  const contados = ciudades.reduce((total, c) => total + c.comercios, 0);
  expect(contados).toBe(comercios.filter((c) => conPrecios.has(c.establecimiento_id)).length);
  expect(contados).toBeGreaterThan(500); // hoy son unos 730: si baja tanto, algo falló en la carga
});

describe.each(ciudades.map((c) => [`${c.ciudad} (${c.departamento})`, c] as const))("%s", (_, c) => {
  const aMenosDe = (km: number) => comerciosCercanos(comercios, c.lat, c.lon, km);

  it("su centro está donde están sus comercios", () => {
    expect(aMenosDe(5).some((x) => x.ciudad === c.ciudad)).toBe(true);
  });

  // Algunos pueblos tienen un solo comercio y sin precios recientes: la web ofrece buscar más lejos
  it(c.comercios > 0 ? "tiene precios cerca" : "tiene precios dentro del radio máximo", () => {
    expect(aMenosDe(c.comercios > 0 ? 5 : 20).some((x) => conPrecios.has(x.establecimiento_id))).toBe(true);
  });
});
