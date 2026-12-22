import { useState } from "react";

import { anterior, type Compra, diferencia } from "../lib/compras";
import { formatoFecha, formatoPlata } from "../lib/formato";
import type { Ubicacion } from "../store/canasta";
import { useCompras } from "../store/compras";
import { type Borrador, ConfirmarCompra } from "./ConfirmarCompra";
import { OpcionBoleta } from "./OpcionBoleta";
import { OpcionQr } from "./OpcionQr";

type Opcion = "qr" | "boleta";

const OPCIONES: Array<{ id: Opcion; titulo: string; privacidad: string }> = [
  {
    id: "qr",
    titulo: "Solo el QR",
    privacidad:
      "El QR no tiene tu nombre, tu cédula ni tu tarjeta: solo el comercio, la fecha y el total. La foto se lee en tu teléfono y no se sube a ningún lado.",
  },
  {
    id: "boleta",
    titulo: "Leer la boleta",
    privacidad:
      "La foto nunca sale de tu teléfono: el texto se lee ahí mismo, borramos todo lo que parezca un dato de pago o personal (tarjeta, cédula, nombre, cuenta) y te mostramos lo que se guarda antes de guardarlo.",
  },
];

const VACIO: Borrador = { qr: null, productos: null };

/** Después de guardar: cuánto gastó comparado con la compra anterior. */
function Guardada({ compra }: { compra: Compra }) {
  const compras = useCompras((s) => s.compras);
  const previa = anterior(compras, compra);
  let mensaje = "Es tu primera compra guardada: con la próxima te mostramos la diferencia.";
  if (previa) {
    const { monto } = diferencia(compra, previa);
    const cuando = `que en tu compra anterior (${formatoFecha(previa.fecha)}${previa.comercio ? `, ${previa.comercio.nombre}` : ""})`;
    mensaje =
      monto === 0
        ? `Gastaste lo mismo ${cuando}.`
        : `Gastaste ${formatoPlata(Math.abs(monto))} ${monto > 0 ? "más" : "menos"} ${cuando}.`;
  }
  return (
    <div className="sobre-amarillo aparecer flex flex-col gap-1 p-4 sm:p-6" role="status">
      <p className="text-[20px] font-semibold tracking-[-0.03em]">Compra guardada</p>
      <p className="text-[15px] leading-snug">{mensaje}</p>
    </div>
  );
}

export function SumarTicket({ ubicacion }: { ubicacion: Ubicacion | null }) {
  const [opcion, setOpcion] = useState<Opcion>("qr");
  const [borrador, setBorrador] = useState<Borrador>(VACIO);
  const [guardada, setGuardada] = useState<Compra | null>(null);
  // Cambiar la clave reinicia los lectores (quedan listos para el próximo ticket)
  const [vuelta, setVuelta] = useState(0);
  const actual = OPCIONES.find((o) => o.id === opcion)!;
  const hayBorrador = borrador.qr !== null || borrador.productos !== null;

  function empezarDeNuevo() {
    setBorrador(VACIO);
    setVuelta((n) => n + 1);
  }

  return (
    <section aria-labelledby="titulo-ticket" className="flex flex-col gap-5">
      <h2 id="titulo-ticket" className="text-[22px] font-semibold tracking-[-0.03em]">
        Sumá un ticket
      </h2>

      <div role="tablist" aria-label="Qué querés sumar" className="grid grid-cols-2 border border-tinta">
        {OPCIONES.map((o) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            id={`pestana-${o.id}`}
            aria-selected={o.id === opcion}
            aria-controls="panel-ticket"
            onClick={() => setOpcion(o.id)}
            className={`h-12 text-[15px] font-medium ${o.id === opcion ? "bg-tinta text-panel" : "hover:bg-fondo"}`}
          >
            {o.titulo}
          </button>
        ))}
      </div>

      {/* Los dos lectores quedan montados: al cambiar de pestaña no se pierde lo leído */}
      <div id="panel-ticket" role="tabpanel" aria-labelledby={`pestana-${opcion}`}>
        <div hidden={opcion !== "qr"}>
          <OpcionQr
            key={`qr-${vuelta}`}
            onLeido={(qr) => {
              setGuardada(null);
              setBorrador((b) => ({ ...b, qr }));
            }}
          />
        </div>
        <div hidden={opcion !== "boleta"}>
          <OpcionBoleta
            key={`boleta-${vuelta}`}
            onListo={(productos) => {
              setGuardada(null);
              setBorrador((b) => ({ ...b, productos }));
            }}
          />
        </div>
      </div>

      <p className="border-t border-linea pt-4 text-[14px] leading-snug text-tinta-suave">{actual.privacidad}</p>

      {hayBorrador && (
        <ConfirmarCompra
          // Un ticket nuevo (otro QR) arranca la confirmación de cero
          key={borrador.qr ? `${borrador.qr.ruc}-${borrador.qr.numero}` : "sin-qr"}
          borrador={borrador}
          ubicacion={ubicacion}
          onIrA={setOpcion}
          onGuardada={(compra) => {
            setGuardada(compra);
            empezarDeNuevo();
          }}
          onDescartar={empezarDeNuevo}
        />
      )}

      {guardada && <Guardada compra={guardada} />}
    </section>
  );
}
