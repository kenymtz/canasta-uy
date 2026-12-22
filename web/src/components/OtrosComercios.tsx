import { MagnifyingGlass } from "@phosphor-icons/react";
import { useEffect, useId, useState } from "react";

import type { Generico, ResultadoComercio } from "../lib/api";
import { contar, normalizar } from "../lib/formato";
import { botonSecundario, campo } from "./estilos";
import { TicketFila } from "./Ticket";

interface Props {
  mejor: ResultadoComercio;
  resto: ResultadoComercio[];
  genericos: Map<string, Generico>;
  presupuesto: number | null;
  seleccionado: number | null;
  onSeleccionar: (id: number | null) => void;
}

const DE_ENTRADA = 10; // en Montevideo pueden ser más de 100: el resto se ve buscando o con el botón

/** Sin tildes, espacios ni signos: "tata" encuentra "Ta - Ta". */
const soloLetras = (texto: string) => normalizar(texto).replace(/[^a-z0-9]/g, "");
const coincide = (r: ResultadoComercio, texto: string) =>
  [r.comercio, r.cadena, r.direccion].some((dato) => soloLetras(dato ?? "").includes(texto));

/** Los demás comercios de la zona, del más barato al más caro, con un buscador para encontrar el de siempre. */
export function OtrosComercios({ mejor, resto, genericos, presupuesto, seleccionado, onSeleccionar }: Props) {
  const id = useId();
  const [busqueda, setBusqueda] = useState("");
  const [todos, setTodos] = useState(false);
  const texto = soloLetras(busqueda);

  // Al elegir un comercio en el mapa tiene que aparecer, aunque esté más abajo o no coincida con lo buscado
  const elegidoAbajo = resto.findIndex((r) => r.establecimiento_id === seleccionado) >= DE_ENTRADA;
  useEffect(() => {
    if (elegidoAbajo) setTodos(true);
  }, [elegidoAbajo]);

  const encontrados = texto ? resto.filter((r) => coincide(r, texto) || r.establecimiento_id === seleccionado) : resto;
  const visibles = texto || todos || elegidoAbajo ? encontrados : encontrados.slice(0, DE_ENTRADA);

  return (
    <section aria-labelledby={id} className="flex flex-col">
      <h2 id={id} className="subtitulo flex items-baseline justify-between gap-3 border-b-2 border-tinta pb-2">
        Otros comercios cerca
        <span className="numeros text-[15px] font-medium text-tinta-suave">{resto.length}</span>
      </h2>
      {resto.length > DE_ENTRADA && (
        <div className="relative mt-4 mb-1">
          <MagnifyingGlass size={20} weight="bold" aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Buscar un comercio"
            placeholder="¿Dónde comprás siempre?"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className={`${campo} pl-11`}
          />
        </div>
      )}
      <ul>
        {visibles.map((r) => (
          <TicketFila
            key={r.establecimiento_id}
            r={r}
            genericos={genericos}
            presupuesto={presupuesto}
            demas={mejor.cobertura === 1 && r.cobertura === 1 ? r.total - mejor.total : null}
            abierto={seleccionado === r.establecimiento_id}
            onAbrir={() => onSeleccionar(seleccionado === r.establecimiento_id ? null : r.establecimiento_id)}
          />
        ))}
      </ul>
      {visibles.length === 0 && (
        <p role="status" className="py-4 text-[15px]">
          {coincide(mejor, texto)
            ? `${mejor.comercio} es el que más te conviene: está arriba de todo.`
            : `No hay ningún "${busqueda.trim()}" con tus productos en esta zona.`}
        </p>
      )}
      {visibles.length < encontrados.length && (
        <button type="button" className={`${botonSecundario} mt-5`} onClick={() => setTodos(true)}>
          Ver {contar(encontrados.length - visibles.length, "comercio")} más
        </button>
      )}
    </section>
  );
}
