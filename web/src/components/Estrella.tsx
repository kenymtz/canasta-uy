import type { ReactNode } from "react";

// La estrella de los carteles de oferta: 16 puntas alrededor de un círculo
const PUNTAS = 16;
const CONTORNO = Array.from({ length: PUNTAS * 2 }, (_, i) => {
  const angulo = (Math.PI * i) / PUNTAS;
  const radio = i % 2 === 0 ? 50 : 42;
  return `${(50 + radio * Math.sin(angulo)).toFixed(1)},${(50 - radio * Math.cos(angulo)).toFixed(1)}`;
}).join(" ");

/** Autoadhesivo de oferta. Para ubicarlo encima de algo, va dentro de un contenedor "absolute". El color lo da la clase de texto; adentro va lo que se quiera destacar. */
export function Estrella({ className = "", children }: { className?: string; children?: ReactNode }) {
  return (
    <div className={`relative grid shrink-0 place-items-center ${className}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
        <polygon points={CONTORNO} fill="currentColor" />
      </svg>
      {children && <div className="relative text-center text-botella">{children}</div>}
    </div>
  );
}
