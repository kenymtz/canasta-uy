import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { rutaFoto } from "./fotos";

const { genericos } = JSON.parse(readFileSync("public/datos/base.json", "utf8")) as { genericos: Array<{ nombre: string }> };

describe("fotos de productos", () => {
  it("arma el nombre del archivo sin tildes ni espacios", () => {
    expect(rutaFoto("Té negro en saquitos")).toBe("/productos/te-negro-en-saquitos.webp");
    expect(rutaFoto("Harina de trigo 0000")).toBe("/productos/harina-de-trigo-0000.webp");
  });

  it("todos los productos publicados tienen foto", () => {
    expect(genericos.filter((g) => !existsSync(`public${rutaFoto(g.nombre)}`)).map((g) => g.nombre)).toEqual([]);
  });

  it("no sobran fotos y todas tienen su crédito", () => {
    const usadas = genericos.map((g) => rutaFoto(g.nombre));
    const creditos = readFileSync("public/fotos.html", "utf8");
    const archivos = readdirSync("public/productos").map((archivo) => `/productos/${archivo}`);
    expect(archivos.filter((ruta) => !usadas.includes(ruta) || !creditos.includes(ruta))).toEqual([]);
  });
});
