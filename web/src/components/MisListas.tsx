import { X } from "@phosphor-icons/react";
import { type FormEvent, useState } from "react";

import { contar } from "../lib/formato";
import { type Items, type Lista, useCanasta } from "../store/canasta";
import { Confirmar } from "./Confirmar";
import { botonPrincipal, botonSecundario, botonTexto, campo } from "./estilos";

/** La lista guardada que es igual a la canasta de ahora, si hay una. */
function listaCargada(listas: Lista[], items: Items): Lista | undefined {
  const nombres = Object.keys(items);
  return listas.find((l) => Object.keys(l.items).length === nombres.length && nombres.every((n) => l.items[n] === items[n]));
}

/** Compras de siempre guardadas con un nombre, para cargarlas con un toque. */
export function MisListas({ onCargada }: { onCargada: () => void }) {
  const { listas, items, cargarLista, borrarLista } = useCanasta();
  const [aBorrar, setABorrar] = useState<string | null>(null);
  const cargada = listaCargada(listas, items);
  if (listas.length === 0) return null;

  return (
    <ul aria-label="Mis listas" className="w-full border-t border-linea">
      {listas.map((l) => (
        <li key={l.nombre} className="flex items-center border-b border-linea">
          {aBorrar === l.nombre ? (
            <div className="py-3">
              <Confirmar
                pregunta={`¿Borrar la lista "${l.nombre}"?`}
                accion="Borrar"
                onSi={() => {
                  borrarLista(l.nombre);
                  setABorrar(null);
                }}
                onNo={() => setABorrar(null)}
              />
            </div>
          ) : (
            <>
              <button
                type="button"
                aria-pressed={l === cargada}
                onClick={() => {
                  cargarLista(l.nombre);
                  onCargada();
                }}
                className="flex min-h-14 min-w-0 flex-1 items-center justify-between gap-3 text-left hover:underline"
              >
                <span className="truncate text-[16px] font-medium">{l.nombre}</span>
                <span className="shrink-0 text-[13px] text-tinta-suave">
                  {l === cargada ? "Cargada" : contar(Object.keys(l.items).length, "producto")}
                </span>
              </button>
              <button
                type="button"
                aria-label={`Borrar la lista ${l.nombre}`}
                onClick={() => setABorrar(l.nombre)}
                className="presionable inline-flex size-12 shrink-0 items-center justify-center text-tinta-suave hover:text-alerta"
              >
                <X size={18} aria-hidden />
              </button>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Le pone nombre a la canasta de ahora y la guarda. */
export function GuardarLista() {
  const { listas, items, guardarLista } = useCanasta();
  /** El nombre que se está escribiendo; null si el formulario está cerrado */
  const [nombre, setNombre] = useState<string | null>(null);
  if (Object.keys(items).length === 0 || listaCargada(listas, items)) return null;

  if (nombre === null) {
    return (
      <button type="button" className={botonSecundario} onClick={() => setNombre("")}>
        Guardar como lista
      </button>
    );
  }

  function guardar(e: FormEvent) {
    e.preventDefault();
    if (!nombre?.trim()) return;
    guardarLista(nombre);
    setNombre(null);
  }

  return (
    <form onSubmit={guardar} className="aparecer flex w-full flex-col gap-3">
      <label className="flex flex-col gap-1.5 text-[14px] font-medium">
        Nombre de la lista
        <input
          autoFocus
          maxLength={40}
          placeholder="Compra del mes"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className={campo}
        />
      </label>
      <div className="flex gap-1">
        <button type="submit" disabled={!nombre.trim()} className={botonPrincipal}>
          {listas.some((l) => l.nombre === nombre.trim()) ? "Actualizar lista" : "Guardar lista"}
        </button>
        <button type="button" className={`${botonTexto} h-12`} onClick={() => setNombre(null)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
