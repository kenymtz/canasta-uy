import { ArrowRight } from "@phosphor-icons/react";

import type { Vista } from "../lib/vistas";
import { Foto } from "./Foto";
import { botonPrincipal } from "./estilos";

interface Props {
  a: Vista;
  texto: string;
  /** Si todavía falta algo para seguir, qué falta */
  falta: string | null;
  /** Productos para mostrar al lado del botón */
  productos?: string[];
}

/** La barra de abajo: siempre dice qué hacer ahora. */
export function Siguiente({ a, texto, falta, productos = [] }: Props) {
  return (
    <div className="sticky bottom-0 z-20 mt-auto flex min-h-19 shrink-0 items-center gap-4 border-t-2 border-tinta bg-panel px-4 py-3 lg:px-8">
      {falta ? (
        <p className="text-[16px] font-medium text-tinta-suave">{falta}</p>
      ) : (
        <>
          {productos.length > 0 && (
            <div className="flex items-end" aria-hidden>
              {productos.slice(-5).map((nombre, i) => (
                <Foto key={nombre} nombre={nombre} className={`aparecer h-11 w-auto max-w-12 ${i > 0 ? "-ml-1" : ""} ${i > 2 ? "max-sm:hidden" : ""}`} />
              ))}
            </div>
          )}
          <a href={`#${a}`} className={`${botonPrincipal} h-13 flex-1 text-[17px] lg:ml-auto lg:max-w-sm`}>
            {texto}
            <ArrowRight size={24} weight="bold" aria-hidden />
          </a>
        </>
      )}
    </div>
  );
}
