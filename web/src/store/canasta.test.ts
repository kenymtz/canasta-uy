import { beforeEach, describe, expect, it } from "vitest";

import type { Generico } from "../lib/api";
import { migrar, sanear, useCanasta } from "./canasta";

const huevos: Generico = {
  producto_canonico_id: 10,
  nombre: "Huevos",
  categoria: "Lácteos y huevos",
  unidad_base: "unidad",
  se_vende_suelto: false,
  comercios_con_precio: 400,
  envase_min: 6,
  envase_max: 6,
};

const aceite: Generico = { ...huevos, producto_canonico_id: 3, nombre: "Aceite de girasol", unidad_base: "l" };

describe("useCanasta", () => {
  beforeEach(() => useCanasta.setState({ items: {}, listas: [] }));

  it("la ciudad guardada pasa al centro corregido; un punto propio no se mueve", () => {
    const minas = { departamento: "Lavalleja", ciudad: "Minas", lat: -34.1, lon: -55.6 };
    const ciudades = [{ ...minas, lat: -34.37, lon: -55.23, comercios: 6 }];
    const { elegirUbicacion, actualizarCentro } = useCanasta.getState();
    elegirUbicacion(minas);
    actualizarCentro(ciudades);
    expect(useCanasta.getState().ubicacion).toEqual({ ...minas, lat: -34.37, lon: -55.23 });

    const punto = { ...minas, ciudad: "Punto en el mapa" };
    elegirUbicacion(punto);
    actualizarCentro(ciudades);
    expect(useCanasta.getState().ubicacion).toEqual(punto);
  });

  it("cada toque suma un envase", () => {
    const { sumar } = useCanasta.getState();
    sumar(aceite);
    expect(useCanasta.getState().items["Aceite de girasol"]).toBe(1);
    sumar(aceite);
    expect(useCanasta.getState().items["Aceite de girasol"]).toBe(2);
  });

  it("restar hasta cero saca el producto de la canasta", () => {
    const { sumar, restar } = useCanasta.getState();
    sumar(huevos);
    sumar(huevos);
    expect(useCanasta.getState().items.Huevos).toBe(2);
    restar(huevos);
    restar(huevos);
    expect(useCanasta.getState().items).not.toHaveProperty("Huevos");
  });

  it("guardar una lista y cargarla después con un toque", () => {
    const { sumar, guardarLista, vaciar, cargarLista } = useCanasta.getState();
    sumar(huevos);
    sumar(aceite);
    guardarLista("Compra del mes");
    vaciar();
    expect(useCanasta.getState().items).toEqual({});
    cargarLista("Compra del mes");
    expect(useCanasta.getState().items).toEqual({ Huevos: 1, "Aceite de girasol": 1 });
  });

  it("guardar con un nombre que ya existe actualiza esa lista", () => {
    const { sumar, guardarLista } = useCanasta.getState();
    sumar(huevos);
    guardarLista("Compra del mes");
    sumar(huevos);
    guardarLista("  Compra del mes ");
    const { listas } = useCanasta.getState();
    expect(listas).toHaveLength(1);
    expect(listas[0].items).toEqual({ Huevos: 2 });
  });

  it("guardar sin nombre o con la canasta vacía no hace nada", () => {
    const { sumar, guardarLista } = useCanasta.getState();
    guardarLista("Vacía");
    sumar(huevos);
    guardarLista("   ");
    expect(useCanasta.getState().listas).toHaveLength(0);
  });

  it("borrar una lista", () => {
    const { sumar, guardarLista, borrarLista } = useCanasta.getState();
    sumar(huevos);
    guardarLista("Asado");
    borrarLista("Asado");
    expect(useCanasta.getState().listas).toHaveLength(0);
  });

  it("el presupuesto vacío o no positivo queda como null", () => {
    const { setPresupuesto } = useCanasta.getState();
    setPresupuesto(1500);
    expect(useCanasta.getState().presupuesto).toBe(1500);
    setPresupuesto(0);
    expect(useCanasta.getState().presupuesto).toBeNull();
  });
});

describe("migrar", () => {
  it("pasa la canasta y las listas guardadas por id (versión 1) a nombres y envases", () => {
    const v1 = {
      items: { 3: 0.9, 999: 2 }, // 999 no existía: se descarta en lugar de adivinar
      listas: [{ nombre: "Asado", items: { 3: 1.8 }, guardada: "2026-09-30T12:00:00Z" }],
      radioKm: 5,
    };
    const migrado = migrar(v1, 1);
    expect(migrado.items).toEqual({ "Aceite de girasol": 1 });
    expect(migrado.listas).toEqual([{ nombre: "Asado", items: { "Aceite de girasol": 2 }, guardada: "2026-09-30T12:00:00Z" }]);
    expect(migrado.radioKm).toBe(5);
  });

  it("lo guardado antes de las listas (versión 0) queda con listas vacías", () => {
    expect(migrar({ items: { 3: 0.9 } }, 0)).toMatchObject({ items: { "Aceite de girasol": 1 }, listas: [] });
  });

  it("no se rompe con lo guardado dañado", () => {
    for (const listas of [null, "x", [null, 3]]) {
      expect(migrar({ items: { Huevos: null, Arroz: "x" }, listas }, 2)).toEqual({ items: {}, listas: [] });
    }
  });

  it("pasa de litros y kilos (versión 2) a envases, y deja lo suelto en kilos", () => {
    const items = { "Arroz blanco": 0.5, Huevos: 12, "Papel higiénico": 120, "Jabón de tocador": 0.5, Manzana: 0.5, Lechuga: 2 };
    expect(migrar({ items, listas: [{ nombre: "Mes", items, guardada: "" }] }, 2)).toEqual({
      items: { "Arroz blanco": 1, Huevos: 2, "Papel higiénico": 1, "Jabón de tocador": 1, Manzana: 0.5, Lechuga: 2 },
      listas: [
        {
          nombre: "Mes",
          items: { "Arroz blanco": 1, Huevos: 2, "Papel higiénico": 1, "Jabón de tocador": 1, Manzana: 0.5, Lechuga: 2 },
          guardada: "",
        },
      ],
    });
  });
});

describe("quitar", () => {
  it("saca de la canasta los productos sin precios y deja el resto", () => {
    useCanasta.setState({ items: { Frutilla: 1, Huevos: 6 } });
    useCanasta.getState().quitar(["Frutilla"]);
    expect(useCanasta.getState().items).toEqual({ Huevos: 6 });
  });
});

describe("sanear", () => {
  const vacio = { ubicacion: null, radioKm: 5, items: {}, presupuesto: null, listas: [] };

  it("con datos dañados arranca de cero en lugar de fallar", () => {
    for (const roto of [null, undefined, "texto", [], { items: null, listas: null, ubicacion: { departamento: "Salto" }, radioKm: "x" }]) {
      expect(sanear(roto)).toEqual(vacio);
    }
  });

  it("conserva lo sano y descarta solo lo roto", () => {
    const ubicacion = { departamento: "Salto", ciudad: "Salto", lat: -31.38, lon: -57.96 };
    const lista = { nombre: "Asado", items: { Chorizos: 1 }, guardada: "2026-09-30" };
    expect(
      sanear({ ubicacion, radioKm: 99, items: { Huevos: 6, Arroz: null, Sal: -1 }, presupuesto: 500, listas: [lista, null, { items: {} }] }),
    ).toEqual({ ubicacion, radioKm: 20, items: { Huevos: 6 }, presupuesto: 500, listas: [lista] });
  });
});
