import { formatoPlata } from "../lib/formato";

/** Un precio como en la etiqueta de la góndola: los pesos grandes y los centésimos chicos, arriba. */
export function Precio({ monto, className = "" }: { monto: number; className?: string }) {
  const texto = formatoPlata(monto);
  const [pesos, centesimos] = texto.split(",");
  return (
    <span className={`precio numeros ${className}`}>
      {/* Quien usa lector de pantalla escucha el precio entero, no en dos partes */}
      <span className="sr-only">{texto}</span>
      <span aria-hidden>
        {pesos}
        {centesimos && <sup>{centesimos}</sup>}
      </span>
    </span>
  );
}
