import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Ciudad, Generico } from "../lib/api";
import { cantidadInicial, paso } from "../lib/pasos";
import { ENVASES_VERSION_2 } from "./envasesVersion2";
import { NOMBRES_VERSION_1 } from "./nombresVersion1";

export interface Ubicacion {
  departamento: string;
  ciudad: string;
  lat: number;
  lon: number;
}

/**
 * Nombre del genérico → cuántos envases, o cuántos kilos si se vende suelto. Se guarda por nombre y no por id: los ids
 * cambian cada vez que la base se arma de cero (la actualización mensual lo hace), los nombres no.
 */
export type Items = Record<string, number>;

/** Una compra que el usuario guardó para cargarla con un toque. */
export interface Lista {
  nombre: string;
  items: Items;
  guardada: string; // fecha ISO
}

interface EstadoCanasta {
  ubicacion: Ubicacion | null;
  radioKm: number;
  items: Items;
  presupuesto: number | null;
  listas: Lista[];
  elegirUbicacion: (u: Ubicacion) => void;
  /** Si la ciudad guardada ahora tiene otro centro (los datos se corrigen), lo actualiza. */
  actualizarCentro: (ciudades: Ciudad[]) => void;
  setRadio: (km: number) => void;
  sumar: (g: Generico) => void;
  restar: (g: Generico) => void;
  /** Saca de la canasta productos que ya no tienen precios (las listas no se tocan). */
  quitar: (nombres: string[]) => void;
  /** Guarda la canasta actual; si ya hay una lista con ese nombre, la actualiza. */
  guardarLista: (nombre: string) => void;
  cargarLista: (nombre: string) => void;
  borrarLista: (nombre: string) => void;
  vaciar: () => void;
  setPresupuesto: (monto: number | null) => void;
}

export const RADIO_MINIMO = 1;
export const RADIO_MAXIMO = 20;
const RADIO_INICIAL = 5;

// Evita arrastrar errores de coma flotante (0,1 + 0,2 = 0,30000000000000004)
const redondear = (n: number) => Math.round(n * 1000) / 1000;

/**
 * Pasa lo guardado por versiones anteriores al formato actual.
 * Versión 0 → 1: se agregan las listas. Versión 1 → 2: los productos pasan de id a nombre.
 * Versión 2 → 3: las cantidades pasan de litros o kilos a envases.
 */
export function migrar(guardado: unknown, version: number): Partial<EstadoCanasta> {
  const estado = { listas: [], ...(guardado as object) } as Partial<EstadoCanasta>;
  /** Cambia cada producto de la canasta y de las listas; lo que da null, o está dañado, se descarta. */
  const convertir = (cambio: (nombre: string, cantidad: number) => [string, number] | null) => {
    const items = (viejos: unknown): Items =>
      Object.fromEntries(
        Object.entries(itemsValidos(viejos)).map(([nombre, cantidad]) => cambio(nombre, cantidad)).filter((e) => e !== null),
      );
    estado.items = items(estado.items);
    estado.listas = (Array.isArray(estado.listas) ? estado.listas : [])
      .filter(esObjeto)
      .map((l) => ({ ...l, items: items(l.items) }) as Lista);
  };
  if (version < 2) {
    convertir((id, cantidad) => (NOMBRES_VERSION_1[Number(id)] ? [NOMBRES_VERSION_1[Number(id)], cantidad] : null));
  }
  if (version < 3) {
    convertir((nombre, cantidad) => {
      const envase = ENVASES_VERSION_2[nombre];
      return [nombre, envase ? Math.max(1, Math.round(cantidad / envase)) : cantidad];
    });
  }
  return estado;
}

const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const esPositivo = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;

function itemsValidos(v: unknown): Items {
  if (!esObjeto(v)) return {};
  return Object.fromEntries(Object.entries(v).filter((e): e is [string, number] => esPositivo(e[1])));
}

/**
 * Lo guardado en el navegador puede estar dañado (otra versión, una extensión, un corte a
 * mitad de camino). Se queda con lo que sirve; con un solo dato roto, antes no abría la web.
 */
export function sanear(guardado: unknown) {
  const g = esObjeto(guardado) ? guardado : {};
  const u = g.ubicacion;
  return {
    ubicacion:
      esObjeto(u) && Number.isFinite(u.lat) && Number.isFinite(u.lon)
        ? { departamento: String(u.departamento ?? ""), ciudad: String(u.ciudad ?? ""), lat: Number(u.lat), lon: Number(u.lon) }
        : null,
    radioKm: esPositivo(g.radioKm) ? Math.min(Math.max(Math.round(g.radioKm), RADIO_MINIMO), RADIO_MAXIMO) : RADIO_INICIAL,
    items: itemsValidos(g.items),
    presupuesto: esPositivo(g.presupuesto) ? g.presupuesto : null,
    listas: (Array.isArray(g.listas) ? g.listas : [])
      .filter((l) => esObjeto(l) && typeof l.nombre === "string" && l.nombre !== "")
      .map((l): Lista => ({ nombre: l.nombre, items: itemsValidos(l.items), guardada: String(l.guardada ?? "") })),
  };
}

// localStorage no existe fuera del navegador (por ejemplo, en los tests)
const almacenamiento = createJSONStorage(() =>
  typeof localStorage !== "undefined"
    ? localStorage
    : { getItem: () => null, setItem: () => {}, removeItem: () => {} },
);

export const useCanasta = create<EstadoCanasta>()(
  persist(
    (set) => ({
      ubicacion: null,
      radioKm: RADIO_INICIAL,
      items: {},
      presupuesto: null,
      listas: [],

      elegirUbicacion: (ubicacion) => set({ ubicacion }),
      actualizarCentro: (ciudades) =>
        set(({ ubicacion: u }) => {
          const c = u && ciudades.find((x) => x.departamento === u.departamento && x.ciudad === u.ciudad);
          return c && (c.lat !== u.lat || c.lon !== u.lon) ? { ubicacion: { ...u, lat: c.lat, lon: c.lon } } : {};
        }),
      setRadio: (radioKm) => set({ radioKm }),

      sumar: (g) =>
        set(({ items }) => {
          const actual = items[g.nombre];
          const nueva = actual === undefined ? cantidadInicial(g) : actual + paso(g);
          return { items: { ...items, [g.nombre]: redondear(nueva) } };
        }),

      restar: (g) =>
        set(({ items }) => {
          const actual = items[g.nombre];
          if (actual === undefined) return {};
          const nueva = redondear(actual - paso(g));
          const resto = { ...items };
          if (nueva <= 0) delete resto[g.nombre];
          else resto[g.nombre] = nueva;
          return { items: resto };
        }),

      quitar: (nombres) =>
        set(({ items }) => ({
          items: Object.fromEntries(Object.entries(items).filter(([n]) => !nombres.includes(n))),
        })),

      guardarLista: (nombre) =>
        set(({ items, listas }) => {
          const limpio = nombre.trim();
          if (!limpio || Object.keys(items).length === 0) return {};
          const nueva: Lista = { nombre: limpio, items: { ...items }, guardada: new Date().toISOString() };
          const otras = listas.filter((l) => l.nombre !== limpio);
          return { listas: [nueva, ...otras] }; // la más reciente primero
        }),

      cargarLista: (nombre) =>
        set(({ listas }) => {
          const lista = listas.find((l) => l.nombre === nombre);
          return lista ? { items: { ...lista.items } } : {};
        }),

      borrarLista: (nombre) => set(({ listas }) => ({ listas: listas.filter((l) => l.nombre !== nombre) })),

      vaciar: () => set({ items: {} }),
      setPresupuesto: (monto) => set({ presupuesto: monto && monto > 0 ? monto : null }),
    }),
    {
      name: "canasta-uy",
      storage: almacenamiento,
      version: 3,
      migrate: (guardado, version) => migrar(guardado, version) as EstadoCanasta,
      merge: (guardado, actual) => ({ ...actual, ...sanear(guardado) }),
    },
  ),
);
