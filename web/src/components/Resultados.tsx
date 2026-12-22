import { type ReactNode, useEffect } from "react";

import type { Cotizacion } from "../hooks/useCotizacion";
import type { Generico, ResultadoComercio } from "../lib/api";
import { RADIO_MAXIMO, useCanasta } from "../store/canasta";
import { botonPrincipal, campo } from "./estilos";
import { TicketDestacado, TicketFila } from "./Ticket";

interface Props {
  cotizacion: Cotizacion;
  genericos: Map<string, Generico>;
  seleccionado: number | null;
  onSeleccionar: (id: number | null) => void;
}

/** Cuánto se ahorra en el mejor contra el más caro, entre los que tienen la canasta completa. */
function ahorro(resultados: ResultadoComercio[]): number {
  const totales = resultados.filter((r) => r.cobertura === 1).map((r) => r.total);
  return totales.length > 1 ? Math.max(...totales) - Math.min(...totales) : 0;
}

/** Cuando no hay resultados: por qué, y un botón para resolverlo. */
function Aviso({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-6 px-5 py-8 lg:px-8 lg:py-10">
      <h1 tabIndex={-1} className="titular text-[clamp(2.25rem,10vw,3.25rem)] outline-none">
        {titulo}
      </h1>
      {children}
    </div>
  );
}

function Presupuesto() {
  const { presupuesto, setPresupuesto } = useCanasta();
  return (
    <label className="flex items-center justify-between gap-4 text-[15px] font-bold">
      <span>
        Tu presupuesto <span className="font-normal text-tinta-suave">(opcional)</span>
      </span>
      <span className="relative w-36">
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tinta-suave">$</span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          step={100}
          value={presupuesto ?? ""}
          onChange={(e) => setPresupuesto(e.target.value ? Number(e.target.value) : null)}
          className={`${campo} numeros pl-7`}
        />
      </span>
    </label>
  );
}

/** Paso 3: en qué comercio conviene comprar la canasta. */
export function Resultados({ cotizacion, genericos, seleccionado, onSeleccionar }: Props) {
  const { ubicacion, radioKm, items, presupuesto, setRadio } = useCanasta();
  const { fase, resultados, error, reintentar } = cotizacion;
  const [mejor, ...resto] = resultados;

  // Si se elige un comercio en el mapa, se lo trae a la vista en la lista
  useEffect(() => {
    if (seleccionado === null) return;
    document.querySelector(`[data-establecimiento="${seleccionado}"]`)?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "nearest",
    });
  }, [seleccionado]);

  if (!ubicacion) {
    return (
      <Aviso titulo="Primero, decinos dónde estás">
        <a href="#donde" className={botonPrincipal}>
          Elegir mi ciudad
        </a>
      </Aviso>
    );
  }
  if (Object.keys(items).length === 0) {
    return (
      <Aviso titulo="Tu canasta está vacía">
        <a href="#canasta" className={botonPrincipal}>
          Elegir productos
        </a>
      </Aviso>
    );
  }
  if (fase === "error") {
    return (
      <Aviso titulo="No pudimos comparar">
        <p className="text-[16px]">{error}</p>
        <button type="button" className={botonPrincipal} onClick={reintentar}>
          Probar de nuevo
        </button>
      </Aviso>
    );
  }
  if (!mejor) {
    if (fase === "cargando") return <Aviso titulo="Comparando precios..." />;
    const masLejos = Math.min(radioKm + 5, RADIO_MAXIMO);
    return (
      <Aviso titulo={`Nada a menos de ${radioKm} km`}>
        <p className="text-[16px]">Ningún comercio de esa zona tiene precios para tu canasta.</p>
        {radioKm < RADIO_MAXIMO ? (
          <button type="button" className={botonPrincipal} onClick={() => setRadio(masLejos)}>
            Buscar hasta {masLejos} km
          </button>
        ) : (
          <a href="#donde" className={botonPrincipal}>
            Cambiar de lugar
          </a>
        )}
      </Aviso>
    );
  }

  return (
    // Mientras se recalcula, lo anterior queda visible pero atenuado: no salta la pantalla
    <div aria-busy={fase === "cargando"} className={`transition-opacity duration-200 ${fase === "cargando" ? "opacity-60" : ""}`}>
      <TicketDestacado
        key={mejor.establecimiento_id}
        r={mejor}
        genericos={genericos}
        presupuesto={presupuesto}
        ahorro={ahorro(resultados)}
      />
      <div className="flex flex-col gap-8 px-5 py-7 lg:px-7">
        <Presupuesto />
        {resto.length > 0 && (
          <section aria-labelledby="titulo-otros">
            <h2 id="titulo-otros" className="subtitulo border-b-2 border-tinta pb-2">
              Otros comercios cerca
            </h2>
            <ul>
              {resto.map((r) => (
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
          </section>
        )}
        <p className="text-[14px] leading-snug text-tinta-suave">
          Los precios son orientativos: verificalos en el comercio.
        </p>
      </div>
    </div>
  );
}
