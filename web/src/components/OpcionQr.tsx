import { CheckCircle, QrCode } from "@phosphor-icons/react";
import jsQR from "jsqr";
import { useState } from "react";

import { formatoFecha, formatoPlata } from "../lib/formato";
import { type CompraQr, leerQrDgi } from "../lib/qrDgi";
import { ElegirFoto } from "./ElegirFoto";
import { botonTexto } from "./estilos";
import { MensajeError } from "./MensajeError";

type Estado =
  | { fase: "inicio" }
  | { fase: "leyendo" }
  | { fase: "leido"; compra: CompraQr }
  | { fase: "error"; mensaje: string };

/** Busca un QR en la foto, en el navegador: la imagen no se manda a ningún lado. */
async function leerQrDeFoto(archivo: File): Promise<string | null> {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, 1600 / Math.max(imagen.width, imagen.height)); // fotos enormes, más lentas
  const ancho = Math.round(imagen.width * escala);
  const alto = Math.round(imagen.height * escala);
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(imagen, 0, 0, ancho, alto);
  return jsQR(ctx.getImageData(0, 0, ancho, alto).data, ancho, alto)?.data ?? null;
}

/** Mini ticket de ejemplo: los productos borroneados y el QR resaltado, que es lo único que se lee. */
function TicketEjemplo() {
  return (
    <figure className="flex w-32 shrink-0 flex-col items-center gap-2 sm:w-36" aria-label="Ejemplo: el código QR está al pie del ticket">
      <div className="w-full">
        <div className="ticket flex flex-col gap-1.5 bg-fondo px-3 pt-3" aria-hidden>
          <div className="h-2 w-16 rounded-full bg-tinta/70" />
          <div className="h-1.5 w-20 rounded-full bg-linea" />
          <div className="my-1 border-t border-linea" />
          {[18, 14, 20, 12].map((ancho, i) => (
            <div key={i} className="flex justify-between opacity-60 blur-[1.2px]">
              <div className="h-1.5 rounded-full bg-tinta-suave" style={{ width: `${ancho * 4}px` }} />
              <div className="h-1.5 w-5 rounded-full bg-tinta-suave" />
            </div>
          ))}
          <div className="my-1 border-t border-linea" />
          <div className="mx-auto mt-1 mb-1 rounded-md bg-rosa p-0.5 text-botella">
            <QrCode size={52} weight="regular" />
          </div>
        </div>
      </div>
      <figcaption className="text-center text-[12px] leading-tight font-medium">Solo este código</figcaption>
    </figure>
  );
}

/** Opción 1: leer solo el QR (comercio, fecha y total). */
export function OpcionQr({ onLeido }: { onLeido: (compra: CompraQr) => void }) {
  const [estado, setEstado] = useState<Estado>({ fase: "inicio" });

  async function alElegirFoto(archivo: File) {
    setEstado({ fase: "leyendo" });
    try {
      const texto = await leerQrDeFoto(archivo);
      if (!texto) {
        setEstado({ fase: "error", mensaje: "No encontramos un código QR en la foto. Probá con más luz y el código entero." });
        return;
      }
      const compra = leerQrDgi(texto);
      setEstado(
        compra
          ? { fase: "leido", compra }
          : { fase: "error", mensaje: "Ese código no es de un ticket de la DGI. Buscá el QR que está al pie del ticket." },
      );
      if (compra) onLeido(compra);
    } catch {
      setEstado({ fase: "error", mensaje: "No pudimos abrir la foto. Probá con otra." });
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <p className="min-w-0 flex-1 text-[15px] leading-snug">
          Escaneá el QR que está al pie del ticket. Nos dice en qué comercio compraste, cuándo y cuánto gastaste, y
          lo guardamos en tus compras.
        </p>
        <TicketEjemplo />
      </div>

      {estado.fase === "leido" ? (
        <div className="aparecer flex flex-col gap-3" aria-live="polite">
          <p className="flex items-center gap-1.5 text-[14px] font-bold text-baja">
            <CheckCircle size={18} weight="fill" aria-hidden />
            Leímos tu {estado.compra.tipo}
          </p>
          <dl className="grid grid-cols-3 gap-2 text-[13px]">
            {[
              ["Comercio (RUC)", estado.compra.ruc],
              ["Fecha", formatoFecha(estado.compra.fecha)],
              ["Total", formatoPlata(estado.compra.monto)],
            ].map(([etiqueta, valor]) => (
              <div key={etiqueta} className="flex flex-col gap-0.5">
                <dt className="text-tinta-suave">{etiqueta}</dt>
                <dd className="numeros font-medium break-all">{valor}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className={`${botonTexto} -ml-2 self-start`} onClick={() => setEstado({ fase: "inicio" })}>
            Escanear otro
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <ElegirFoto
            sacar={estado.fase === "leyendo" ? "Leyendo el código..." : "Escanear el QR"}
            deshabilitado={estado.fase === "leyendo"}
            onArchivo={alElegirFoto}
          />
          <p className="text-[12.5px] leading-snug text-tinta-suave">También sirve una captura de pantalla del QR.</p>
          {estado.fase === "error" && <MensajeError>{estado.mensaje}</MensajeError>}
        </div>
      )}
    </div>
  );
}
