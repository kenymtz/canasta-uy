import { Moon, Receipt, Sun } from "@phosphor-icons/react";

import { useTema } from "../lib/tema";
import type { Vista } from "../lib/vistas";
import { Estrella } from "./Estrella";

export interface Paso {
  vista: Vista;
  titulo: string;
  /** Lo que ya se eligió en ese paso, o qué falta */
  valor: string;
}

/** Sol o luna: muestra el modo al que se pasa al tocarlo. */
function BotonTema() {
  const { tema, alternar } = useTema();
  const [Icono, accion] = tema === "oscuro" ? [Sun, "Cambiar a modo claro"] : [Moon, "Cambiar a modo oscuro"];
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={accion}
      title={accion}
      className="presionable inline-flex size-11 items-center justify-center rounded-lg hover:bg-fondo"
    >
      <Icono size={22} weight="bold" aria-hidden />
    </button>
  );
}

/** Los tres pasos, siempre a la vista: dónde estás parado, qué elegiste y cómo volver a cambiarlo. */
function Pasos({ pasos, actual }: { pasos: Paso[]; actual: Vista }) {
  return (
    <nav aria-label="Pasos" className="order-last col-span-2 lg:order-none lg:flex-1">
      <ol className="mx-auto grid h-14 max-w-2xl grid-cols-3 lg:h-full">
        {pasos.map(({ vista, titulo, valor }, i) => {
          const activo = vista === actual;
          return (
            <li key={vista} className="min-w-0">
              <a
                href={`#${vista}`}
                aria-current={activo ? "step" : undefined}
                className={`presionable flex h-full items-center gap-2 px-3 lg:gap-3 lg:px-4 ${
                  activo ? "bg-tinta text-panel" : "hover:bg-fondo"
                }`}
              >
                <span className="precio text-[30px] leading-none lg:text-[36px]">{i + 1}</span>
                <span className="min-w-0">
                  <span className="block text-[14px] leading-tight font-bold">{titulo}</span>
                  <span className={`numeros block truncate text-[12px] leading-tight ${activo ? "opacity-80" : "text-tinta-suave"}`}>
                    {valor}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** En el celular, al bajar se esconde el primer renglón y los pasos quedan fijos arriba. */
export function Encabezado({ pasos, actual }: { pasos: Paso[]; actual: Vista }) {
  return (
    <header className="sticky -top-14 z-30 grid shrink-0 grid-cols-[1fr_auto] border-b-2 border-tinta bg-panel lg:static lg:flex lg:h-16">
      <a href="#donde" className="flex h-14 items-center gap-2 pl-3 text-[21px] sm:pl-4 font-extrabold tracking-[-0.04em] whitespace-nowrap lg:h-auto lg:px-6">
        <Estrella className="size-7 text-tomate" />
        Canasta UY
      </a>
      <Pasos pasos={pasos} actual={actual} />
      <div className="flex items-center gap-1 pr-1 sm:pr-2 lg:pr-4">
        <a
          href="#compras"
          aria-current={actual === "compras" ? "page" : undefined}
          className={`presionable flex h-11 items-center gap-2 rounded-lg px-2 text-[14px] sm:px-3 font-bold whitespace-nowrap ${
            actual === "compras" ? "bg-tinta text-panel" : "hover:bg-fondo"
          }`}
        >
          <Receipt size={22} weight="bold" className="max-sm:hidden" aria-hidden />
          Mis compras
        </a>
        <BotonTema />
      </div>
    </header>
  );
}
