import { CaretDown, CheckCircle, WarningCircle } from "@phosphor-icons/react";

import type { CSSProperties } from "react";

import type { Generico, LineaCanasta, ResultadoComercio } from "../lib/api";
import { fondoDe } from "../lib/fotos";
import { formatoCantidad, formatoFecha, formatoKm, formatoPlata, nombreProducto } from "../lib/formato";
import { Foto } from "./Foto";
import { Estrella } from "./Estrella";
import { Precio } from "./Precio";

/** "2 × Aceite ... a $ 80" o "1,5 kg de Manzana ... a $ 139 el kg" si se vende suelto. */
function queComprar(linea: LineaCanasta, g: Generico | undefined): string {
  const producto = nombreProducto(linea.producto);
  if (g?.se_vende_suelto) {
    return `${formatoCantidad(linea.cantidad, g.unidad_base)} de ${producto} a ${formatoPlata(linea.precio)} el kg`;
  }
  return `${linea.unidades} × ${producto} a ${formatoPlata(linea.precio)}`;
}

interface PropsTicket {
  r: ResultadoComercio;
  genericos: Map<string, Generico>;
  presupuesto: number | null;
}

/** Producto por producto: qué comprar, cuánto sale, qué falta y si entra en el presupuesto. */
function Detalle({ r, genericos, presupuesto }: PropsTicket) {
  return (
    <div className="flex flex-col gap-3">
      <ul>
        {r.detalle.map((l) => (
          <li key={l.generico} className="flex items-center gap-3 border-b border-linea py-2">
            <span className={`flex size-13 shrink-0 items-end justify-center rounded-lg pb-1 ${fondoDe(genericos.get(l.generico)?.categoria)}`}>
              <Foto nombre={l.generico} className="size-11" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-bold">{l.generico}</span>
              <span className="block text-[13px] leading-snug text-tinta-suave">{queComprar(l, genericos.get(l.generico))}</span>
            </span>
            <Precio monto={l.costo} className="text-[22px]" />
          </li>
        ))}
      </ul>
      {r.faltantes.length > 0 && (
        <p className="flex gap-1.5 text-[14px] leading-snug text-alerta">
          <WarningCircle size={18} className="shrink-0" aria-hidden />
          No tiene: {r.faltantes.join(", ")}
        </p>
      )}
      {presupuesto !== null &&
        (r.entra_en_presupuesto ? (
          <p className="flex gap-1.5 text-[14px] font-bold">
            <CheckCircle size={18} weight="fill" className="shrink-0" aria-hidden />
            Entra en tu presupuesto
          </p>
        ) : (
          <p className="text-[14px] font-bold text-alerta">Te pasás por {formatoPlata(r.total - presupuesto)}</p>
        ))}
      <p className="numeros text-[13px] text-tinta-suave">Precios del {formatoFecha(r.fecha_precios)}</p>
    </div>
  );
}

const lugar = (r: ResultadoComercio) => [r.direccion, `a ${formatoKm(r.distancia_km)}`].filter(Boolean).join(", ");

export interface Ahorro {
  monto: number;
  /** Entre cuántos comercios con la canasta completa se compara */
  comercios: number;
}

/** La respuesta: el comercio que más conviene, cuánto sale y cuánto se ahorra. */
export function TicketDestacado({ ahorro, ...p }: PropsTicket & { ahorro: Ahorro | null }) {
  const { r } = p;
  return (
    <article aria-label={`Ticket de ${r.comercio}`} data-establecimiento={r.establecimiento_id} className="aparecer">
      <div className="ticket bg-tomate text-white">
        <div className="relative flex flex-col gap-1 px-5 pt-6 pb-6 lg:px-7 lg:pt-8">
          <h1 tabIndex={-1} className="text-[18px] font-bold outline-none">
            {r.cobertura === 1 ? "Acá te sale más barata" : "El que tiene más de tu canasta"}
          </h1>
          {/* El tamaño baja con el largo del número, para dejarle lugar a la estrella */}
          <p className="total" style={{ "--largo": formatoPlata(r.total).length } as CSSProperties}>
            <Precio monto={r.total} />
          </p>
          {ahorro && (
            <div className="absolute top-3 right-3 lg:top-4 lg:right-4">
              <Estrella className="pegar size-24 rotate-8 text-manteca lg:size-28">
                <p className="text-[11px] leading-[1.05] font-bold lg:text-[12px]">
                  Ahorrás
                  <br />
                  hasta
                </p>
                <Precio monto={ahorro.monto} className="text-[25px] leading-tight lg:text-[30px]" />
              </Estrella>
            </div>
          )}
          <h2 className="text-[24px] leading-tight font-extrabold tracking-[-0.03em] text-balance">{r.comercio}</h2>
          <p className="text-[15px] font-medium">{lugar(r)}</p>
          {ahorro && (
            <p className="text-[15px] font-medium text-balance">
              Pagás {formatoPlata(ahorro.monto)} menos que en el más caro de los {ahorro.comercios} que tienen todo.
            </p>
          )}
        </div>
      </div>
      <div className="px-5 pt-5 lg:px-7">
        <Detalle {...p} />
      </div>
    </article>
  );
}

interface PropsFila extends PropsTicket {
  abierto: boolean;
  onAbrir: () => void;
  /** Cuánto más caro sale que el mejor; null si no se pueden comparar porque a uno le falta algo */
  demas: number | null;
}

/** Un comercio más en la lista; se abre para ver su detalle. */
export function TicketFila({ abierto, onAbrir, demas, ...p }: PropsFila) {
  const { r } = p;
  return (
    <li className="scroll-mt-18 border-b border-linea" data-establecimiento={r.establecimiento_id}>
      <button
        type="button"
        aria-expanded={abierto}
        onClick={onAbrir}
        className="group grid w-full grid-cols-[1fr_auto_auto] items-center gap-3 py-3.5 text-left"
      >
        <span className="min-w-0">
          <span className="block text-[16px] leading-snug font-bold group-hover:underline">{r.comercio}</span>
          <span className="block text-[13px] text-tinta-suave">
            {formatoKm(r.distancia_km)},{" "}
            {r.cobertura === 1 ? "tiene todo" : `tiene ${r.productos_con_precio} de ${r.productos_pedidos}`}
          </span>
        </span>
        <span className="flex flex-col items-end">
          <Precio monto={r.total} className="text-[24px] leading-tight" />
          {demas !== null && (
            <span className="numeros text-[13px] text-tinta-suave">{demas > 0 ? `${formatoPlata(demas)} más` : "sale igual"}</span>
          )}
        </span>
        <CaretDown size={16} weight="bold" aria-hidden className={`transition-transform duration-200 ${abierto ? "rotate-180" : ""}`} />
      </button>
      {abierto && (
        <div className="aparecer pb-5">
          {r.direccion && <p className="mb-3 text-[14px] text-tinta-suave">{r.direccion}</p>}
          <Detalle {...p} />
        </div>
      )}
    </li>
  );
}
