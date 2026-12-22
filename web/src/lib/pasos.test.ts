import { describe, expect, it } from "vitest";

import type { Generico } from "./api";
import { cantidadInicial, paso } from "./pasos";

const generico = (nombre: string, se_vende_suelto: boolean) => ({ nombre, se_vende_suelto }) as Generico;

describe("cuánto suma cada toque", () => {
  it("lo que viene en envase va de a uno", () => {
    expect(paso(generico("Aceite de girasol", false))).toBe(1);
    expect(cantidadInicial(generico("Jabón de tocador", false))).toBe(1);
  });

  it("lo suelto va de a medio kilo", () => {
    expect(paso(generico("Manzana", true))).toBe(0.5);
    expect(cantidadInicial(generico("Manzana", true))).toBe(0.5);
  });

  it("el pollo entero arranca en 2 kg y se ajusta de a medio", () => {
    expect(cantidadInicial(generico("Pollo entero", true))).toBe(2);
    expect(paso(generico("Pollo entero", true))).toBe(0.5);
  });
});
