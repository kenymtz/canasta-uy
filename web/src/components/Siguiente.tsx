import { ArrowRight } from "@phosphor-icons/react";

import type { Vista } from "../lib/vistas";

interface Props {
  a: Vista;
  texto: string;
  /** Si todavía falta algo para seguir, qué falta */
  falta: string | null;
}

/** El botón grande de abajo: siempre dice qué hacer ahora. */
export function Siguiente({ a, texto, falta }: Props) {
  const clase = "flex h-16 w-full items-center justify-between px-5 text-[17px] font-medium lg:px-8";
  return (
    <div className="sticky bottom-0 z-20 mt-auto shrink-0 bg-panel">
      {falta ? (
        <p className={`${clase} border-t border-linea bg-fondo text-tinta-suave`}>{falta}</p>
      ) : (
        <a href={`#${a}`} className={`${clase} presionable bg-tinta text-panel`}>
          {texto}
          <ArrowRight size={24} aria-hidden />
        </a>
      )}
    </div>
  );
}
