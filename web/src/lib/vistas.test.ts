import { describe, expect, it } from "vitest";

import { vistaDelHash, vistaInicial } from "./vistas";

const nada = { hash: "", search: "", hayUbicacion: false, hayProductos: false };

describe("vistaDelHash", () => {
  it("reconoce los pasos y rechaza lo demás", () => {
    expect(vistaDelHash("#canasta")).toBe("canasta");
    expect(vistaDelHash("")).toBeNull();
    expect(vistaDelHash("#otra-cosa")).toBeNull();
  });
});

describe("vistaInicial", () => {
  it("arranca por lo primero que falta", () => {
    expect(vistaInicial(nada)).toBe("donde");
    expect(vistaInicial({ ...nada, hayProductos: true })).toBe("donde");
    expect(vistaInicial({ ...nada, hayUbicacion: true })).toBe("canasta");
    expect(vistaInicial({ ...nada, hayUbicacion: true, hayProductos: true })).toBe("precios");
  });

  it("respeta el paso que viene en la dirección", () => {
    expect(vistaInicial({ ...nada, hash: "#compras" })).toBe("compras");
  });

  it("al volver de Google muestra Mis compras", () => {
    expect(vistaInicial({ ...nada, search: "?code=abc" })).toBe("compras");
  });
});
