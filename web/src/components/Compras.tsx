import type { Ubicacion } from "../store/canasta";
import { Cuenta } from "./Cuenta";
import { MisCompras } from "./MisCompras";
import { SumarTicket } from "./SumarTicket";

/** Todo lo de tus tickets, aparte de comparar precios: sumar uno, ver el historial y la cuenta. */
export function Compras({ ubicacion }: { ubicacion: Ubicacion | null }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-12 px-5 py-8 lg:py-14">
      <div className="flex flex-col gap-4">
        <h1 tabIndex={-1} className="titular text-[clamp(2.75rem,12vw,4.5rem)] outline-none">
          Mis compras
        </h1>
        <p className="max-w-[46ch] text-[16px] leading-snug text-tinta-suave">
          Guardá tus tickets y mirá cuánto gastaste y qué subió desde la última vez.
        </p>
      </div>
      <SumarTicket ubicacion={ubicacion} />
      <MisCompras />
      <Cuenta />
    </div>
  );
}
