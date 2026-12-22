import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { Generico } from "./api";
import { buscarProductos, esComercio } from "./buscar";
import { SINONIMOS } from "./sinonimos";

const { genericos } = JSON.parse(readFileSync("public/datos/base.json", "utf8")) as { genericos: Generico[] };
const buscar = (texto: string) => buscarProductos(genericos, texto).encontrados.map((g) => g.nombre);
const por = (texto: string) => buscarProductos(genericos, texto).por;

describe("buscarProductos", () => {
  it.each([
    ["refresco", "Gaseosa cola"],
    ["refrescos", "Gaseosa cola"],
    ["shampoo", "Champú"],
    ["lavandina", "Hipoclorito de sodio"],
    ["agua jane", "Hipoclorito de sodio"],
    ["Pasta de dientes", "Pasta dental"],
    ["polenta", "Harina de maíz"],
    ["panchos", "Frankfurters"],
    ["coca cola", "Gaseosa cola"],
    ["yerva", "Yerba mate"],
    ["papel higenico", "Papel higiénico"],
    ["panales", "Pañales"],
  ])("%s → %s", (texto, producto) => {
    expect(buscar(texto)[0]).toBe(producto);
  });

  it("si la palabra está completa, no mezcla las que solo empiezan igual", () => {
    expect(buscar("pan")).toEqual(["Pan de molde", "Pan flauta"]);
    expect(buscar("te")).toEqual(["Té negro en saquitos"]);
    expect(buscar("pañ")).toEqual(["Pañales", "Pañales para adultos"]);
  });

  it("busca mientras se escribe y acepta el nombre de una categoría", () => {
    expect(buscar("yer")).toEqual(["Yerba mate"]);
    expect(buscar("verdura")).toContain("Lechuga");
  });

  it("dice por qué encontró cada cosa", () => {
    expect(por("arroz")).toBe("nombre");
    expect(por("shampoo")).toBe("otro nombre");
    expect(por("baldo")).toBe("marca");
    expect(por("yerva")).toBe("parecido");
  });

  it("si no tenemos ese producto, ofrece lo más cercano; si no hay nada, no inventa", () => {
    expect(por("aceite de oliva")).toBe("parecido");
    expect(buscar("aceite de oliva")).toContain("Aceite de girasol");
    for (const texto of ["cebolla", "atún", "suavizante", "pañuelos", "", "...", "(["]) expect(buscar(texto)).toEqual([]);
  });

  it("todos los productos se encuentran por su nombre", () => {
    for (const g of genericos) expect(buscar(g.nombre)).toContain(g.nombre);
  });
});

it("cada sinónimo es de un producto del catálogo", () => {
  // Contra el catálogo completo y no contra los publicados: algunos productos no tienen precio todos los meses
  const catalogo = readFileSync("../sql/transform/sipc_catalogo.sql", "utf8");
  expect(Object.keys(SINONIMOS).filter((nombre) => !catalogo.includes(`'${nombre}'`))).toEqual([]);
});

it("encuentra un comercio aunque se escriba sin espacios ni tildes", () => {
  expect(esComercio("tata", "Ta - Ta - Malvín Norte", null)).toBe(true);
  expect(esComercio("MALVIN", "Ta - Ta - Malvín Norte", null)).toBe(true);
  expect(esComercio("disco", "Ta - Ta - Malvín Norte", null)).toBe(false);
});
