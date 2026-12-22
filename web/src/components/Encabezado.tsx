import { Moon, Sun } from "@phosphor-icons/react";

import { useTema } from "../lib/tema";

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
      className="presionable inline-flex w-14 items-center justify-center border-l border-linea hover:bg-tinta hover:text-panel"
    >
      <Icono size={20} aria-hidden />
    </button>
  );
}

export function Encabezado({ enCompras }: { enCompras: boolean }) {
  return (
    <header className="flex h-14 shrink-0 justify-between border-b border-linea">
      <a href="#donde" className="flex items-center px-4 text-[20px] font-semibold tracking-[-0.05em] lg:px-6">
        Canasta UY
      </a>
      <div className="flex">
        <a
          href={enCompras ? "#precios" : "#compras"}
          className="presionable flex items-center border-l border-linea px-4 text-[14px] font-medium hover:bg-tinta hover:text-panel lg:px-6"
        >
          {enCompras ? "Comparar precios" : "Mis compras"}
        </a>
        <BotonTema />
      </div>
    </header>
  );
}
