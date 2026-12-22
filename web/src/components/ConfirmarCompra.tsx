import { MagnifyingGlass, WarningCircle } from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";

import { api, type Comercio } from "../lib/api";
import type { ProductoBoleta } from "../lib/boleta";
import { type Compra, type ComercioCompra, comercioSugerido, idCompra } from "../lib/compras";
import { formatoFecha, formatoPlata, normalizar } from "../lib/formato";
import type { CompraQr } from "../lib/qrDgi";
import type { Ubicacion } from "../store/canasta";
import { useCompras } from "../store/compras";
import { botonPrincipal, botonTexto, campo, enlace } from "./estilos";
import { MensajeError } from "./MensajeError";

export interface Borrador {
  qr: CompraQr | null;
  productos: ProductoBoleta[] | null;
}

interface Props {
  borrador: Borrador;
  ubicacion: Ubicacion | null;
  onIrA: (opcion: "qr" | "boleta") => void;
  onGuardada: (compra: Compra) => void;
  onDescartar: () => void;
}

const RADIO_COMERCIOS_KM = 15;
const VISIBLES = 6;

function hoy(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function aComercioCompra(c: Comercio): ComercioCompra {
  return { establecimiento_id: c.establecimiento_id, nombre: c.nombre, direccion: c.direccion, ciudad: c.ciudad };
}

/** El RUC dice qué empresa es, no qué sucursal: el usuario elige entre los comercios cercanos. */
function ElegirComercio({
  ubicacion,
  elegido,
  onElegir,
}: {
  ubicacion: Ubicacion | null;
  /** undefined: todavía no eligió; null: eligió "no está en la lista" */
  elegido: ComercioCompra | null | undefined;
  onElegir: (c: ComercioCompra | null) => void;
}) {
  const [cercanos, setCercanos] = useState<Comercio[]>([]);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    if (!ubicacion) return;
    let vigente = true;
    api
      .comercios(ubicacion.lat, ubicacion.lon, RADIO_COMERCIOS_KM)
      .then((c) => vigente && setCercanos(c))
      .catch(() => vigente && setCercanos([]));
    return () => {
      vigente = false;
    };
  }, [ubicacion]);

  const visibles = useMemo(() => {
    const texto = normalizar(busqueda.trim());
    const filtrados = texto
      ? cercanos.filter((c) => normalizar(`${c.nombre} ${c.cadena ?? ""} ${c.direccion ?? ""}`).includes(texto))
      : cercanos;
    const lista = filtrados.slice(0, VISIBLES);
    // El elegido (por ejemplo, el sugerido por el historial) siempre se ve
    if (elegido && !lista.some((c) => c.establecimiento_id === elegido.establecimiento_id)) {
      const completo = cercanos.find((c) => c.establecimiento_id === elegido.establecimiento_id);
      if (completo) lista.unshift(completo);
    }
    return lista;
  }, [cercanos, busqueda, elegido]);

  if (!ubicacion) {
    return (
      <p className="text-[14px] leading-snug">
        <a href="#donde" className={enlace}>
          Elegí tu ciudad
        </a>{" "}
        y te mostramos los comercios cercanos para que marques dónde compraste. También podés guardarla sin comercio.
      </p>
    );
  }

  const opcion = (id: string, activo: boolean, titulo: string, detalle: string | null, alElegir: () => void) => (
    <label
      key={id}
      className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 px-3 py-3 ${
        activo ? "border-tinta bg-fondo" : "border-linea hover:border-tinta"
      }`}
    >
      <input type="radio" name="comercio-compra" checked={activo} onChange={alElegir} className="mt-1 accent-tomate" />
      <span className="min-w-0">
        <span className="block text-[14px] leading-snug font-medium">{titulo}</span>
        {detalle && <span className="block text-[12.5px] text-tinta-suave">{detalle}</span>}
      </span>
    </label>
  );

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-[15px] font-medium">¿En qué comercio?</legend>
      <div className="relative">
        <MagnifyingGlass size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tinta-suave" aria-hidden />
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por nombre o dirección"
          aria-label="Buscar comercio"
          className={`${campo} pl-10`}
        />
      </div>
      {visibles.map((c) =>
        opcion(
          String(c.establecimiento_id),
          elegido?.establecimiento_id === c.establecimiento_id,
          c.nombre,
          [c.direccion, `${c.distancia_km.toLocaleString("es-UY")} km`].filter(Boolean).join(" · "),
          () => onElegir(aComercioCompra(c)),
        ),
      )}
      {opcion("ninguno", elegido === null, "No está en la lista", "Se guarda igual, sin comercio", () => onElegir(null))}
    </fieldset>
  );
}

/** Junta lo leído del QR y de la boleta en una compra, y la guarda en "Mis compras". */
export function ConfirmarCompra({ borrador, ubicacion, onIrA, onGuardada, onDescartar }: Props) {
  const { compras, guardar } = useCompras();
  const { qr, productos } = borrador;
  const [comercio, setComercio] = useState<ComercioCompra | null | undefined>(
    () => comercioSugerido(compras, qr?.ruc ?? null) ?? undefined,
  );
  const [fechaManual, setFechaManual] = useState(hoy);
  const [repetida, setRepetida] = useState(false);

  // Si después se escanea el QR, se propone el comercio que se eligió antes para esa empresa
  const ruc = qr?.ruc ?? null;
  useEffect(() => {
    const sugerido = comercioSugerido(useCompras.getState().compras, ruc);
    if (sugerido) setComercio(sugerido);
  }, [ruc]);

  const sumaProductos = (productos ?? []).reduce((suma, p) => suma + p.precio, 0);
  const total = qr?.monto ?? Math.round(sumaProductos * 100) / 100;
  const fecha = qr?.fecha ?? fechaManual;

  // Con ubicación hay que marcar el comercio (o "no está en la lista"); sin ubicación, no se puede
  const faltaComercio = ubicacion !== null && comercio === undefined;

  function alGuardar() {
    const compra: Compra = {
      id: idCompra(qr),
      fecha,
      total,
      ruc: qr?.ruc ?? null,
      comercio: comercio ?? null,
      productos: productos ?? [],
      guardada: new Date().toISOString(),
    };
    if (guardar(compra)) onGuardada(compra);
    else setRepetida(true);
  }

  return (
    <div className="aparecer flex flex-col gap-5 rounded-xl border-2 border-tinta p-4 sm:p-6" aria-live="polite">
      <h3 className="subtitulo">Tu compra</h3>

      <dl className="grid grid-cols-3 gap-2 text-[13px]">
        <div className="flex flex-col gap-0.5">
          <dt className="text-tinta-suave">Fecha</dt>
          <dd>
            {qr ? (
              <span className="numeros font-medium">{formatoFecha(fecha)}</span>
            ) : (
              <input
                type="date"
                value={fechaManual}
                max={hoy()}
                onChange={(e) => e.target.value && setFechaManual(e.target.value)}
                aria-label="Fecha de la compra"
                className="numeros h-10 w-full rounded-lg border-2 border-linea bg-panel px-1.5 text-[14px]"
              />
            )}
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-tinta-suave">{qr ? "Total" : "Suma de productos"}</dt>
          <dd className="numeros font-medium">{formatoPlata(total)}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-tinta-suave">Productos</dt>
          <dd className="numeros font-medium">{productos ? productos.length : "Sin detalle"}</dd>
        </div>
      </dl>

      {qr && productos && Math.abs(sumaProductos - qr.monto) > Math.max(1, qr.monto * 0.02) && (
        <p className="flex gap-1.5 text-[13px] leading-snug text-tinta" role="status">
          <WarningCircle size={16} className="mt-px shrink-0 text-alerta" aria-hidden />
          <span>
            Los productos suman <strong className="numeros font-medium">{formatoPlata(sumaProductos)}</strong> y el ticket
            dice <strong className="numeros font-medium">{formatoPlata(qr.monto)}</strong>. Puede que falte alguno o que
            un precio se haya leído mal: podés corregirlos en <strong className="font-medium">Leer la boleta</strong>.
          </span>
        </p>
      )}
      {!productos && (
        <p className="flex flex-wrap items-center gap-x-1.5 text-[13px] leading-snug text-tinta-suave">
          ¿Querés registrar también qué compraste?
          <button type="button" className={enlace} onClick={() => onIrA("boleta")}>
            Leé la boleta
          </button>
        </p>
      )}
      {!qr && (
        <p className="flex flex-wrap items-center gap-x-1.5 text-[13px] leading-snug text-tinta-suave">
          Con el QR del ticket tomamos la fecha y el total exactos.
          <button type="button" className={enlace} onClick={() => onIrA("qr")}>
            Escanealo
          </button>
        </p>
      )}

      <ElegirComercio ubicacion={ubicacion} elegido={comercio} onElegir={setComercio} />

      {faltaComercio && <p className="text-[13px] text-tinta-suave">Marcá el comercio para guardarla.</p>}
      {repetida && <MensajeError>Este ticket ya está en tus compras.</MensajeError>}

      <div className="flex flex-wrap gap-2">
        <button type="button" className={botonPrincipal} onClick={alGuardar} disabled={repetida || faltaComercio}>
          Guardar en Mis compras
        </button>
        <button type="button" className={`${botonTexto} h-12`} onClick={onDescartar}>
          Descartar
        </button>
      </div>
    </div>
  );
}
