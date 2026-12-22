import { describe, expect, it } from "vitest";

import { masCercano } from "./geo";

const montevideo = { nombre: "Montevideo", lat: -34.9, lon: -56.16 };
const salto = { nombre: "Salto", lat: -31.38, lon: -57.96 };

describe("masCercano", () => {
  it("elige el lugar más cercano al punto", () => {
    expect(masCercano([montevideo, salto], -31.7, -57.9)).toBe(salto);
  });

  it("devuelve null si no hay lugares", () => {
    expect(masCercano([], -34, -56)).toBeNull();
  });
});
