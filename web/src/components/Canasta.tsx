import { MagnifyingGlass, Minus, Plus } from "@phosphor-icons/react";
import { useMemo, useState } from "react";

import type { Generico } from "../lib/api";
import { type Busqueda, buscarProductos } from "../lib/buscar";
import { formatoCantidad } from "../lib/formato";
import { fondoDe } from "../lib/fotos";
import { useCanasta } from "../store/canasta";
import { Confirmar } from "./Confirmar";
import { Foto } from "./Foto";
import { botonSecundario, botonTexto, campo, enlace } from "./estilos";
import { GuardarLista, MisListas } from "./MisListas";

const TU_CANASTA = "Tu canasta";
const PISTAS: Record<Generico["unidad_base"], string> = {
  kg: "por peso",
  l: "por litro",
  unidad: "por unidad",
  m: "por metro",
};

// Sin "presionable": al achicarse, el botón de sumar dejaría de cubrir la tarjeta justo al tocarla
const botonCantidad = "transition-colors inline-flex size-11 shrink-0 items-center justify-center rounded-lg";

function Producto({ g }: { g: Generico }) {
  const cantidad = useCanasta((s) => s.items[g.nombre]);
  const { sumar, restar } = useCanasta.getState();
  const elegido = cantidad !== undefined;

  return (
    <li className={`relative flex flex-col overflow-hidden rounded-xl border-2 ${elegido ? "border-tinta" : "border-linea"}`}>
      <div className={`flex justify-center pt-4 ${fondoDe(g.categoria)}`}>
        <Foto nombre={g.nombre} className="size-28" />
      </div>
      <div className="flex flex-1 flex-col justify-between gap-2 border-t-6 border-botella p-2.5">
        <div className="px-0.5">
          <p className="text-[15px] leading-tight font-bold text-pretty hyphens-auto">{g.nombre}</p>
          <p className="mt-0.5 text-[13px] text-tinta-suave">{g.se_vende_suelto ? "suelto, por kilo" : PISTAS[g.unidad_base]}</p>
        </div>
        <div className="flex items-center justify-between">
          {elegido && (
            <>
              {/* z-10: por encima del botón de sumar, que ocupa toda la tarjeta */}
              <button
                type="button"
                className={`${botonCantidad} z-10 bg-fondo hover:bg-linea`}
                aria-label={`Menos ${g.nombre}`}
                onClick={() => restar(g)}
              >
                <Minus size={20} weight="bold" aria-hidden />
              </button>
              <span className="precio numeros text-[22px]" aria-live="polite">
                {formatoCantidad(cantidad, g.unidad_base)}
              </span>
            </>
          )}
          <button
            type="button"
            className={`${botonCantidad} after:absolute after:inset-0 ${elegido ? "bg-tinta text-panel" : "ml-auto bg-tomate text-white"}`}
            aria-label={`${elegido ? "Más" : "Agregar"} ${g.nombre}`}
            onClick={() => sumar(g)}
          >
            <Plus size={20} weight="bold" aria-hidden />
          </button>
        </div>
      </div>
    </li>
  );
}

/** Por qué aparece algo que no se llama como lo que se escribió. Si se llama igual, no hace falta. */
function explicar(por: Busqueda["por"], texto: string): string | null {
  if (por === "otro nombre") return `Esto es lo que tenemos para "${texto}":`;
  if (por === "marca") return "Comparamos todas las marcas: en cada comercio te mostramos la más barata.";
  if (por === "parecido") return `No encontramos "${texto}". ¿Buscabas algo de esto?`;
  return null;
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

  const texto = busqueda.trim();
  const { encontrados, por } = useMemo(() => buscarProductos(genericos, texto), [genericos, texto]);
  const visibles = texto
    ? encontrados
    : genericos.filter((g) => (categoria === TU_CANASTA ? g.nombre in items : g.categoria === categoria));
  const explicacion = texto && encontrados.length > 0 ? explicar(por, texto) : null;

  return (
    <section aria-labelledby="titulo-que" className="flex flex-col gap-5 px-4 py-6 lg:px-8 lg:py-9">
      <h1 id="titulo-que" tabIndex={-1} className="titular text-[clamp(2.4rem,10.5vw,4rem)] outline-none">
        Qué vas a comprar
      </h1>

      <MisListas
        onCargada={() => {
          setBusqueda("");
          setCategoria(TU_CANASTA);
        }}
      />

      <div className="relative">
        <MagnifyingGlass size={20} weight="bold" aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2" />
        <input
          type="search"
          aria-label="Buscar un producto"
          placeholder="Buscar: yerba, refresco, shampoo..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className={`${campo} pl-11`}
        />
      </div>

      {!texto && (
        <div role="group" aria-label="Categorías" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
          {categorias.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === categoria}
              onClick={() => setCategoria(c)}
              className={`presionable h-11 shrink-0 rounded-lg border-2 px-3.5 text-[14px] font-bold whitespace-nowrap ${
                c === categoria ? "border-tinta bg-tinta text-panel" : "border-linea hover:border-tinta"
              }`}
            >
              {c === TU_CANASTA ? `${TU_CANASTA} (${cantidadItems})` : c}
            </button>
          ))}
        </div>
      )}

      {sinPrecios.length > 0 && (
        <div className="flex flex-col items-start gap-3 rounded-xl border-2 border-alerta p-4 text-[14px] leading-snug">
          <p>
            <strong className="font-bold text-alerta">Hoy sin precios:</strong> {sinPrecios.join(", ")}. No los
            contamos en la comparación.
          </p>
          <button type="button" className={botonSecundario} onClick={() => quitar(sinPrecios)}>
            Quitar de la canasta
          </button>
        </div>
      )}

      <p role="status" className={explicacion ? "text-[16px] font-medium text-pretty" : "sr-only"}>
        {explicacion}
      </p>

      {visibles.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(168px,1fr))]">
          {visibles.map((g) => (
            <Producto key={g.nombre} g={g} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-4 rounded-xl bg-fondo px-5 py-10 text-[16px] text-tinta-suave">
          <p className="text-pretty">
            {texto
              ? `No encontramos "${texto}" entre los ${genericos.length} productos que comparamos.`
              : "Tu canasta está vacía. Tocá una categoría y sumá productos con el +."}
          </p>
          {texto && (
            <button type="button" className={botonSecundario} onClick={() => setBusqueda("")}>
              Ver productos por categoría
            </button>
          )}
        </div>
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

      <p className="text-[13px] text-tinta-suave">
        Las fotos son ilustrativas.{" "}
        <a href={`${import.meta.env.BASE_URL}fotos.html`} className={enlace}>
          De dónde salen
        </a>
      </p>
    </section>
  );
}
