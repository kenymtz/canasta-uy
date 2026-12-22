import { lazy, Suspense, useEffect, useRef, useState } from "react";

import { Canasta } from "./components/Canasta";
import { Encabezado } from "./components/Encabezado";
import { botonPrincipal, botonSecundario } from "./components/estilos";
import { Limite } from "./components/Limite";
import { type Paso, Pasos } from "./components/Pasos";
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

// El mapa en el celular, según el paso. svh y no dvh: así no cambia de tamaño cuando el
// navegador esconde su barra al bajar
const ALTO_MAPA = { donde: "order-last h-[60svh]", canasta: "invisible h-0", precios: "h-[32svh]" };

const recargar = (
  <button type="button" className={botonSecundario} onClick={() => location.reload()}>
    Recargar la página
  </button>
);

export default function App() {
  const { ubicacion, radioKm, items, presupuesto, elegirUbicacion } = useCanasta();
  const cantidad = Object.keys(items).length;
  const vista = useVista(ubicacion !== null, cantidad > 0);
  const enCompras = vista === "compras";
  const catalogo = useCatalogo();
  const { ciudades, genericos, genericosPorNombre } = catalogo;
  const cotizacion = useCotizacion({ ubicacion, radioKm, items, presupuesto, genericos: genericosPorNombre });
  const [seleccionado, setSeleccionado] = useState<number | null>(null);
  useSesion();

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

  function elegirPunto(lat: number, lon: number) {
    if (vista !== "donde") return; // un toque sin querer en el mapa no cambia el lugar elegido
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
    { vista: "donde", titulo: "Dónde", valor: ubicacion && ubicacion.ciudad },
    { vista: "canasta", titulo: "Canasta", valor: cantidad > 0 ? contar(cantidad, "producto") : null },
    { vista: "precios", titulo: "Precios", valor: mejor ? formatoPlata(mejor.total) : "Sin comparar" },
  ];

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <Encabezado enCompras={enCompras} />

      {!enCompras && (
        // Escritorio: mapa a la izquierda y panel con su propio scroll a la derecha.
        // Celular: el mapa va debajo al elegir el lugar (primero, la pregunta), arriba al ver
        // precios, y se esconde al elegir productos, que necesita toda la pantalla.
        <main className="flex flex-1 flex-col lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_520px]">
          <section
            aria-label="Mapa de comercios"
            className={`overflow-hidden lg:visible lg:order-none lg:h-full ${ALTO_MAPA[vista]}`}
          >
            <div className={`bg-fondo lg:h-full ${vista === "donde" ? "h-[60svh]" : "h-[32svh]"}`}>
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
                    onElegirPunto={elegirPunto}
                  />
                </Suspense>
              </Limite>
            </div>
          </section>

          <div ref={panel} className="flex flex-col border-linea max-lg:grow lg:overflow-y-auto lg:border-l">
            <Pasos pasos={pasos} actual={vista} />
            {catalogo.fase === "error" ? (
              <div className="flex flex-col items-start gap-6 px-5 py-8 lg:px-8" role="alert">
                <h1 className="titular text-[clamp(2.25rem,10vw,3.25rem)]">No pudimos cargar los precios</h1>
                <p className="text-[16px]">Revisá tu conexión y probá de nuevo.</p>
                <button type="button" className={botonPrincipal} onClick={catalogo.reintentar}>
                  Probar de nuevo
                </button>
              </div>
            ) : catalogo.fase === "cargando" ? (
              <p className="px-5 py-8 text-[16px] text-tinta-suave lg:px-8" role="status">
                Cargando precios...
              </p>
            ) : vista === "donde" ? (
              <>
                <Ubicacion ciudades={ciudades} ultimoPrecio={catalogo.ultimoPrecio} />
                <Siguiente a="canasta" texto="Elegir productos" falta={ubicacion ? null : "Elegí tu departamento para seguir"} />
              </>
            ) : vista === "canasta" ? (
              <>
                <Canasta genericos={genericos} />
                <Siguiente
                  a={ubicacion ? "precios" : "donde"}
                  texto={ubicacion ? "Ver dónde conviene" : "Elegir dónde estoy"}
                  falta={cantidad > 0 ? null : "Sumá al menos un producto"}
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
        <main hidden={!enCompras} className="flex-1 lg:min-h-0 lg:overflow-y-auto">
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
