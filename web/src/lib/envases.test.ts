import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { buscarEnvase } from "./envases";

const { genericos } = JSON.parse(readFileSync("public/datos/base.json", "utf8")) as { genericos: Array<{ nombre: string }> };

describe("buscarEnvase", () => {
  it("todos los productos publicados tienen dibujo", () => {
    expect(genericos.filter((g) => !buscarEnvase(g.nombre)).map((g) => g.nombre)).toEqual([]);
  });

  it("no confunde palabras parecidas", () => {
    expect(buscarEnvase("Papa")?.forma).toBe("papa");
    expect(buscarEnvase("Papel higiénico")?.forma).toBe("rollo");
    expect(buscarEnvase("Pulpa de tomate")?.forma).toBe("carton");
    expect(buscarEnvase("Fideos al huevo")?.forma).toBe("bolsa");
    expect(buscarEnvase("Cinta adhesiva")?.forma).toBe("rollo");
  });

  it("un producto que no conoce queda sin dibujo propio", () => {
    expect(buscarEnvase("Destornillador")).toBeNull();
  });
});
