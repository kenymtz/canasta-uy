import NumberFlow from "@number-flow/react";
import { MagnifyingGlass, Minus, Plus } from "@phosphor-icons/react";
import { useMemo, useState } from "react";

import type { Generico } from "../lib/api";
import { normalizar, partesCantidad } from "../lib/formato";
import { useCanasta } from "../store/canasta";
import { Confirmar } from "./Confirmar";
import { botonSecundario, botonTexto, campo } from "./estilos";
import { GuardarLista, MisListas } from "./MisListas";

const TU_CANASTA = "Tu canasta";
const PISTAS: Record<Generico["unidad_base"], string> = {
  kg: "por peso",
  l: "por litro",
  unidad: "por unidad",
  m: "por metro",
};

const botonCantidad = "presionable inline-flex size-12 shrink-0 items-center justify-center hover:bg-tinta hover:text-panel";

function FilaProducto({ g }: { g: Generico }) {
  const cantidad = useCanasta((s) => s.items[g.nombre]);
  const { sumar, restar } = useCanasta.getState();
  const elegido = cantidad !== undefined;
  const { valor, sufijo } = partesCantidad(cantidad ?? 0, g.unidad_base);

  return (
    <li className="flex min-h-16 items-center gap-3 border-b border-linea">
      <div className="min-w-0 flex-1 py-2.5">
        <p className="text-[16px] leading-snug font-medium text-pretty">{g.nombre}</p>
        <p className="text-[13px] text-tinta-suave">{g.se_vende_suelto ? "suelto, por kilo" : PISTAS[g.unidad_base]}</p>
      </div>
      {elegido && (
        <>
          <button type="button" className={botonCantidad} aria-label={`Menos ${g.nombre}`} onClick={() => restar(g)}>
            <Minus size={20} aria-hidden />
          </button>
          <span className="numeros flex w-14 shrink-0 items-baseline justify-center gap-1 text-[15px] font-semibold" aria-live="polite">
            <NumberFlow value={valor} locales="es-UY" format={{ maximumFractionDigits: 2 }} />
            {sufijo}
          </span>
        </>
      )}
      <button
        type="button"
        className={`${botonCantidad} ${elegido ? "bg-tinta text-panel" : ""}`}
        aria-label={`${elegido ? "Más" : "Agregar"} ${g.nombre}`}
        onClick={() => sumar(g)}
      >
        <Plus size={20} aria-hidden />
      </button>
    </li>
  );
}

/** Paso 2: qué vas a comprar. */
export function Canasta({ genericos }: { genericos: Generico[] }) {
  const { items, quitar, vaciar } = useCanasta();
  const cantidadItems = Object.keys(items).length;
  const categorias = useMemo(() => [TU_CANASTA, ...new Set(genericos.map((g) => g.categoria))], [genericos]);
  const [categoria, setCategoria] = useState(cantidadItems > 0 ? TU_CANASTA : categorias[1]);
  const [busqueda, setBusqueda] = useState("");
  const [vaciando, setVaciando] = useState(false);

  // Productos de la canasta (o de una lista vieja) que ya no tienen precios vigentes
  const sinPrecios = useMemo(() => {
    const nombres = new Set(genericos.map((g) => g.nombre));
    return Object.keys(items).filter((n) => !nombres.has(n));
  }, [genericos, items]);

  const texto = normalizar(busqueda.trim());
  const visibles = genericos.filter((g) => {
    if (texto) return normalizar(g.nombre).includes(texto);
    return categoria === TU_CANASTA ? g.nombre in items : g.categoria === categoria;
  });

  return (
    <section aria-labelledby="titulo-que" className="flex flex-col gap-6 px-5 py-8 lg:px-8 lg:py-10">
      <h1 id="titulo-que" tabIndex={-1} className="titular text-[clamp(2.5rem,11vw,3.5rem)] outline-none">
        Qué vas a comprar
      </h1>

      <MisListas
        onCargada={() => {
          setBusqueda("");
          setCategoria(TU_CANASTA);
        }}
      />

      <div className="relative">
        <MagnifyingGlass size={20} aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2" />
        <input
          type="search"
          aria-label="Buscar un producto"
          placeholder="Buscar: yerba, arroz, jabón..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className={`${campo} pl-11`}
        />
      </div>

      {!texto && (
        <div role="group" aria-label="Categorías" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
          {categorias.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === categoria}
              onClick={() => setCategoria(c)}
              className={`presionable h-10 shrink-0 border px-3.5 text-[14px] font-medium whitespace-nowrap ${
                c === categoria ? "border-tinta bg-tinta text-panel" : "border-linea hover:border-tinta"
              }`}
            >
              {c === TU_CANASTA ? `${TU_CANASTA} (${cantidadItems})` : c}
            </button>
          ))}
        </div>
      )}

      {sinPrecios.length > 0 && (
        <div className="flex flex-col items-start gap-3 border border-alerta p-4 text-[14px] leading-snug">
          <p>
            <strong className="font-semibold text-alerta">Hoy sin precios:</strong> {sinPrecios.join(", ")}. No los
            contamos en la comparación.
          </p>
          <button type="button" className={botonSecundario} onClick={() => quitar(sinPrecios)}>
            Quitar de la canasta
          </button>
        </div>
      )}

      {visibles.length > 0 ? (
        <ul className="border-t border-linea">
          {visibles.map((g) => (
            <FilaProducto key={g.nombre} g={g} />
          ))}
        </ul>
      ) : (
        <p className="border-y border-linea py-8 text-[15px] text-tinta-suave">
          {texto
            ? `No encontramos "${busqueda.trim()}". Probá con otra palabra.`
            : "Tu canasta está vacía. Tocá una categoría y sumá productos con el +."}
        </p>
      )}

      {cantidadItems > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <GuardarLista />
          {vaciando ? (
            <Confirmar
              pregunta="¿Sacar todos los productos de la canasta?"
              accion="Vaciar"
              onSi={() => {
                vaciar();
                setVaciando(false);
              }}
              onNo={() => setVaciando(false)}
            />
          ) : (
            <button type="button" className={`${botonTexto} h-11`} onClick={() => setVaciando(true)}>
              Vaciar la canasta
            </button>
          )}
        </div>
      )}
    </section>
  );
}
