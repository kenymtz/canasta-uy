import { lazy, Suspense, useEffect, useRef, useState } from "react";

import { Canasta } from "./components/Canasta";
import { Encabezado, type Paso } from "./components/Encabezado";
import { botonPrincipal, botonSecundario } from "./components/estilos";
import { Limite } from "./components/Limite";
import { Resultados } from "./components/Resultados";
import { Siguiente } from "./components/Siguiente";
import { PUNTO_EN_EL_MAPA, Ubicacion } from "./components/Ubicacion";
import { useCatalogo } from "./hooks/useCatalogo";
import { useCotizacion } from "./hooks/useCotizacion";
import { useSesion } from "./hooks/useSesion";
import { useVista } from "./hooks/useVista";
import { contar, formatoPlata } from "./lib/formato";
import { masCercano } from "./lib/geo";
import { useCanasta } from "./store/canasta";

// El mapa y el lector de tickets pesan: se descargan aparte, recién cuando hacen falta
const Mapa = lazy(() => import("./components/Mapa").then((m) => ({ default: m.Mapa })));
const Compras = lazy(() => import("./components/Compras").then((m) => ({ default: m.Compras })));

// Escritorio: panel a la izquierda, con su propio scroll, y mapa a la derecha. El panel es ancho
// en la portada y para elegir productos; al ver precios, el protagonista es el mapa.
const COLUMNAS = {
  donde: "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]",
  canasta: "lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]",
  precios: "lg:grid-cols-[480px_minmax(0,1fr)]",
};
// Celular: el mapa va debajo al elegir el lugar (primero, la pregunta), arriba al ver precios, y
// se esconde al elegir productos, que necesita toda la pantalla. svh y no dvh: así no cambia de
// tamaño cuando el navegador esconde su barra al bajar
const ALTO_MAPA = { donde: "order-last h-[60svh]", canasta: "invisible h-0", precios: "h-[34svh]" };

const recargar = (
  <button type="button" className={botonSecundario} onClick={() => location.reload()}>
    Recargar la página
  </button>
);

export default function App() {
  const { ubicacion, radioKm, items, presupuesto, elegirUbicacion, actualizarCentro } = useCanasta();
  const cantidad = Object.keys(items).length;
  const vista = useVista(ubicacion !== null, cantidad > 0);
  const enCompras = vista === "compras";
  const catalogo = useCatalogo();
  const { ciudades, genericos, genericosPorNombre } = catalogo;
  const cotizacion = useCotizacion({ ubicacion, radioKm, items, presupuesto, genericos: genericosPorNombre });
  const [seleccionado, setSeleccionado] = useState<number | null>(null);
  useSesion();

  // La ciudad guardada en una visita anterior puede tener ahora un centro mejor
  useEffect(() => actualizarCentro(ciudades), [ciudades, actualizarCentro]);

  // Con resultados nuevos, no queda nada abierto en la lista
  useEffect(() => setSeleccionado(null), [cotizacion.resultados]);

  // Una vez abierta, "Mis compras" queda montada: al ir a elegir la ciudad no se pierde un ticket a medio cargar
  const comprasAbiertas = useRef(false);
  comprasAbiertas.current ||= enCompras;

  // Al cambiar de paso se empieza desde arriba y el lector de pantalla anuncia el título
  const panel = useRef<HTMLDivElement>(null);
  const vistaAnterior = useRef(vista);
  useEffect(() => {
    if (vistaAnterior.current === vista) return;
    vistaAnterior.current = vista;
    if (seleccionado !== null) return; // se vino tocando un comercio en el mapa: la lista ya se ubicó en él
    window.scrollTo(0, 0);
    panel.current?.scrollTo(0, 0);
    document.querySelector<HTMLElement>("main:not([hidden]) h1")?.focus({ preventScroll: true });
  }, [vista, seleccionado]);

  /** Un toque en el mapa: en el paso 1 elige el lugar; después, abre el comercio que se tocó. */
  function tocarMapa(lat: number, lon: number, comercio: number | null) {
    if (vista !== "donde") {
      if (cotizacion.resultados.some((r) => r.establecimiento_id === comercio)) elegirComercio(comercio!);
      return;
    }
    elegirUbicacion({
      departamento: masCercano(ciudades, lat, lon)?.departamento ?? "",
      ciudad: PUNTO_EN_EL_MAPA,
      lat,
      lon,
    });
  }

  function elegirComercio(id: number) {
    setSeleccionado(id);
    location.hash = "precios";
  }

  const mejor = cotizacion.resultados[0];
  const pasos: Paso[] = [
    { vista: "donde", titulo: "Dónde", valor: ubicacion ? ubicacion.ciudad : "Falta elegir" },
    { vista: "canasta", titulo: "Canasta", valor: cantidad > 0 ? contar(cantidad, "producto") : "Falta elegir" },
    { vista: "precios", titulo: "Precios", valor: mejor ? formatoPlata(mejor.total) : "Sin comparar" },
  ];

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <Encabezado pasos={pasos} actual={vista} />

      {vista !== "compras" && (
        <main className={`flex flex-1 flex-col lg:grid lg:min-h-0 ${COLUMNAS[vista]}`}>
          <section aria-label="Mapa de comercios" className={`overflow-hidden lg:visible lg:order-last lg:h-full ${ALTO_MAPA[vista]}`}>
            <div className={`bg-fondo lg:h-full ${vista === "donde" ? "h-[60svh]" : "h-[34svh]"}`}>
              <Limite
                alternativa={
                  <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center text-[15px]">
                    <p>No pudimos mostrar el mapa. Podés comparar precios igual, sin él.</p>
                    {recargar}
                  </div>
                }
              >
                <Suspense>
                  <Mapa
                    ubicacion={ubicacion}
                    radioKm={radioKm}
                    resultados={cotizacion.resultados}
                    seleccionado={seleccionado}
                    onSeleccionar={elegirComercio}
                    onTocar={tocarMapa}
                  />
                </Suspense>
              </Limite>
            </div>
          </section>

          {/* relative: sin esto, los textos para lectores de pantalla de la lista estiran toda la página */}
          <div ref={panel} className="relative flex flex-col border-tinta max-lg:grow lg:overflow-y-auto lg:border-r-2">
            {catalogo.fase === "error" ? (
              <div className="flex flex-col items-start gap-6 px-5 py-8 lg:px-8" role="alert">
                <h1 className="titular text-[clamp(2.25rem,10vw,3.25rem)]">No pudimos cargar los precios</h1>
                <p className="text-[16px]">Revisá tu conexión y probá de nuevo.</p>
                <button type="button" className={botonPrincipal} onClick={catalogo.reintentar}>
                  Probar de nuevo
                </button>
              </div>
            ) : catalogo.fase === "cargando" && vista !== "donde" ? (
              <p className="px-5 py-8 text-[16px] text-tinta-suave lg:px-8" role="status">
                Cargando precios...
              </p>
            ) : vista === "donde" ? (
              <>
                <Ubicacion ciudades={ciudades} ultimoPrecio={catalogo.ultimoPrecio} />
                {ubicacion && <Siguiente a="canasta" texto="Elegir productos" falta={null} />}
              </>
            ) : vista === "canasta" ? (
              <>
                <Canasta genericos={genericos} />
                <Siguiente
                  a={ubicacion ? "precios" : "donde"}
                  texto={ubicacion ? "Ver dónde conviene" : "Elegir dónde estoy"}
                  falta={cantidad > 0 ? null : "Sumá al menos un producto"}
                  productos={Object.keys(items)}
                />
              </>
            ) : (
              <Resultados
                cotizacion={cotizacion}
                genericos={genericosPorNombre}
                seleccionado={seleccionado}
                onSeleccionar={setSeleccionado}
              />
            )}
          </div>
        </main>
      )}

      {comprasAbiertas.current && (
        <main hidden={!enCompras} className="relative flex-1 lg:min-h-0 lg:overflow-y-auto">
          <Limite
            alternativa={
              <div className="flex flex-col items-start gap-4 px-5 py-8">
                <p>No pudimos abrir Mis compras.</p>
                {recargar}
              </div>
            }
          >
            <Suspense fallback={<p className="px-5 py-8 text-tinta-suave">Cargando...</p>}>
              <Compras ubicacion={ubicacion} />
            </Suspense>
          </Limite>
        </main>
      )}
    </div>
  );
}
