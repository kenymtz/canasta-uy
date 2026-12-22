import NumberFlow from "@number-flow/react";
import { CaretDown, CheckCircle, WarningCircle } from "@phosphor-icons/react";

import type { Generico, LineaCanasta, ResultadoComercio } from "../lib/api";
import { formatoCantidad, formatoFecha, formatoPlata, nombreProducto } from "../lib/formato";

const km = new Intl.NumberFormat("es-UY", { maximumFractionDigits: 1 });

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
      <ul className="border-t border-linea">
        {r.detalle.map((l) => (
          <li key={l.generico} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-linea py-2.5">
            <span className="text-[15px] font-medium">{l.generico}</span>
            <span className="numeros text-right text-[15px] font-medium">{formatoPlata(l.costo)}</span>
            <span className="col-span-2 text-[13px] leading-snug text-tinta-suave">
              {queComprar(l, genericos.get(l.generico))}
            </span>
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
          <p className="flex gap-1.5 text-[14px] font-medium">
            <CheckCircle size={18} weight="fill" className="shrink-0" aria-hidden />
            Entra en tu presupuesto
          </p>
        ) : (
          <p className="text-[14px] font-medium text-alerta">Te pasás por {formatoPlata(r.total - presupuesto)}</p>
        ))}
      <p className="numeros text-[13px] text-tinta-suave">Precios del {formatoFecha(r.fecha_precios)}</p>
    </div>
  );
}

const lugar = (r: ResultadoComercio) => [r.direccion, `a ${km.format(r.distancia_km)} km`].filter(Boolean).join(", ");

/** La respuesta: el comercio que más conviene y cuánto sale. */
export function TicketDestacado(p: PropsTicket) {
  const { r } = p;
  return (
    <article aria-label={`Ticket de ${r.comercio}`} data-establecimiento={r.establecimiento_id} className="ticket sobre-amarillo aparecer">
      <div className="flex flex-col gap-6 px-5 pt-7 pb-6 lg:px-8 lg:pt-9">
        <div className="flex flex-col gap-1">
          <h1 tabIndex={-1} className="text-[16px] font-medium outline-none">
            {r.cobertura === 1 ? "Acá te sale más barata" : "El que tiene más de tu canasta"}
          </h1>
          <NumberFlow
            value={r.total}
            locales="es-UY"
            format={{ style: "currency", currency: "UYU", minimumFractionDigits: Number.isInteger(r.total) ? 0 : 2 }}
            className="numeros titular text-[clamp(3rem,15vw,4.5rem)]"
          />
          <h2 className="mt-1 text-[24px] leading-tight font-semibold tracking-[-0.03em] text-balance">{r.comercio}</h2>
          <p className="text-[15px] text-tinta-suave">{lugar(r)}</p>
        </div>
        <Detalle {...p} />
      </div>
    </article>
  );
}

interface PropsFila extends PropsTicket {
  abierto: boolean;
  onAbrir: () => void;
}

/** Un comercio más en la lista; se abre para ver su detalle. */
export function TicketFila({ abierto, onAbrir, ...p }: PropsFila) {
  const { r } = p;
  return (
    <li className="scroll-mt-16 border-b border-linea" data-establecimiento={r.establecimiento_id}>
      <button
        type="button"
        aria-expanded={abierto}
        onClick={onAbrir}
        className="group grid w-full grid-cols-[1fr_auto_auto] items-center gap-3 py-3.5 text-left"
      >
        <span className="min-w-0">
          <span className="block text-[16px] leading-snug font-medium group-hover:underline">{r.comercio}</span>
          <span className="block text-[13px] text-tinta-suave">
            {km.format(r.distancia_km)} km,{" "}
            {r.cobertura === 1 ? "tiene todo" : `tiene ${r.productos_con_precio} de ${r.productos_pedidos}`}
          </span>
        </span>
        <span className="numeros text-[17px] font-semibold tracking-[-0.02em]">{formatoPlata(r.total)}</span>
        <CaretDown size={16} aria-hidden className={`transition-transform duration-200 ${abierto ? "rotate-180" : ""}`} />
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
