import type { Ubicacion } from "../store/canasta";
import { Cuenta } from "./Cuenta";
import { Foto } from "./Foto";
import { MisCompras } from "./MisCompras";
import { SumarTicket } from "./SumarTicket";

/** Todo lo de tus tickets, aparte de comparar precios: sumar uno, ver el historial y la cuenta. */
export function Compras({ ubicacion }: { ubicacion: Ubicacion | null }) {
  return (
    <>
      <div className="sobre-color bg-celeste">
        <div className="mx-auto flex max-w-2xl items-end justify-between gap-4 px-5 pt-8 lg:pt-14">
          <div className="flex flex-col gap-3 pb-7 lg:pb-10">
            <h1 tabIndex={-1} className="titular text-[clamp(2.5rem,11vw,3.75rem)] outline-none sm:whitespace-nowrap">
              Mis compras
            </h1>
            <p className="max-w-[40ch] text-[16px] leading-snug font-medium">
              Guardá tus tickets y mirá cuánto gastaste y qué subió desde la última vez.
            </p>
          </div>
          <div className="flex shrink-0 items-end gap-1" aria-hidden>
            <Foto nombre="Vino tinto" className="-mr-10 size-24 max-sm:hidden lg:size-36" />
            <Foto nombre="Pulpa de tomate" className="size-24 lg:size-28" />
            <Foto nombre="Huevos" className="size-24 max-sm:hidden lg:size-28" />
          </div>
        </div>
        <div className="h-2 bg-botella" />
      </div>
      <div className="mx-auto flex max-w-2xl flex-col gap-12 px-5 py-8 lg:py-12">
        <SumarTicket ubicacion={ubicacion} />
        <MisCompras />
        <Cuenta />
      </div>
    </>
  );
}
