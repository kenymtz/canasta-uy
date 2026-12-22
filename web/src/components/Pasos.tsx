import type { Vista } from "../lib/vistas";

export interface Paso {
  vista: Vista;
  titulo: string;
  /** Lo que ya se eligió en ese paso, o null si falta */
  valor: string | null;
}

/** Los tres pasos, siempre a la vista: dónde estás parado, qué elegiste y cómo volver a cambiarlo. */
export function Pasos({ pasos, actual }: { pasos: Paso[]; actual: Vista }) {
  return (
    <nav aria-label="Pasos" className="sticky top-0 z-20 shrink-0 border-b border-linea bg-panel">
      <ol className="grid grid-cols-3 divide-x divide-linea">
        {pasos.map(({ vista, titulo, valor }, i) => {
          const activo = vista === actual;
          return (
            <li key={vista} className="min-w-0">
              <a
                href={`#${vista}`}
                aria-current={activo ? "step" : undefined}
                className={`presionable flex h-16 flex-col justify-center gap-0.5 px-3 lg:px-4 ${
                  activo ? "bg-tinta text-panel" : "hover:bg-fondo"
                }`}
              >
                <span className="text-[14px] font-medium">
                  {i + 1}. {titulo}
                </span>
                <span className={`numeros truncate text-[13px] ${activo ? "opacity-75" : "text-tinta-suave"}`}>
                  {valor ?? "Falta elegir"}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
