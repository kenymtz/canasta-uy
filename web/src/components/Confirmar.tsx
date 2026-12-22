import { botonPeligro, botonTexto } from "./estilos";

interface Props {
  pregunta: string;
  accion: string;
  onSi: () => void;
  onNo: () => void;
  ocupado?: boolean;
}

/** Pregunta antes de borrar algo que no se puede recuperar. */
export function Confirmar({ pregunta, accion, onSi, onNo, ocupado = false }: Props) {
  return (
    <div role="group" aria-label={pregunta} className="flex flex-col items-start gap-2">
      <p className="text-[14px] leading-snug">{pregunta}</p>
      <div className="flex gap-1">
        <button type="button" className={botonPeligro} disabled={ocupado} onClick={onSi}>
          {accion}
        </button>
        {/* El foco va a Cancelar: un Enter de más no borra nada */}
        <button type="button" autoFocus className={botonTexto} onClick={onNo}>
          Cancelar
        </button>
      </div>
    </div>
  );
}
