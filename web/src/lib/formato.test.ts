import { describe, expect, it } from "vitest";

import { contar, formatoEnvase, formatoFecha, formatoPeso, formatoPlata, nombreProducto } from "./formato";

describe("formatoPlata", () => {
  it("usa punto de miles y coma decimal, como en Uruguay", () => {
    expect(formatoPlata(1480.5)).toBe("$ 1.480,50");
  });

  it("no muestra decimales si el monto es entero, y el signo no se separa del número", () => {
    expect(formatoPlata(79)).toBe("$ 79");
    expect(formatoPlata(1518)).toBe("$ 1.518");
  });
});

describe("formatoPeso", () => {
  it("muestra gramos debajo del kilo y coma decimal arriba", () => {
    expect(formatoPeso(0.5)).toBe("500 g");
    expect(formatoPeso(1.5)).toBe("1,5 kg");
    expect(formatoPeso(2)).toBe("2 kg");
  });
});

describe("formatoEnvase", () => {
  it.each([
    [0.9, 0.9, "l", "900 ml"],
    [0.35, 0.93, "l", "350 a 930 ml"],
    [0.9, 1.5, "l", "900 ml a 1,5 l"],
    [1, 1.02, "l", "1 l"],
    [6, 6, "unidad", "paquete de 6 unidades"],
    [1, 2, "unidad", "1 a 2 unidades"],
    [1, 1, "unidad", "por unidad"],
    [120, 200, "m", "paquete de 120 a 200 m"],
  ] as const)("de %s a %s %s → %s", (envase_min, envase_max, unidad_base, texto) => {
    expect(formatoEnvase({ envase_min, envase_max, unidad_base })).toBe(texto);
  });
});

describe("nombreProducto", () => {
  it("saca la cantidad que el SIPC agrega al final de algunos nombres", () => {
    expect(nombreProducto("Papa Blanca,  1.0 kilogramos")).toBe("Papa Blanca");
    expect(nombreProducto("Crema Facial Revitalift Filler Dia, 50.0 mililitros")).toBe("Crema Facial Revitalift Filler Dia");
  });

  it("deja igual los nombres sin ese agregado", () => {
    expect(nombreProducto("Arroz blanco Aruba tipo Patna Bolsa 1 kg.")).toBe("Arroz blanco Aruba tipo Patna Bolsa 1 kg.");
  });
});

describe("formatoFecha y contar", () => {
  it("escribe la fecha como en Uruguay", () => {
    expect(formatoFecha("2026-09-30")).toBe("30/09/2026");
  });

  it("usa el singular solo con 1", () => {
    expect(contar(1, "producto")).toBe("1 producto");
    expect(contar(0, "producto")).toBe("0 productos");
    expect(contar(1200, "comercio")).toBe("1.200 comercios");
  });
});
