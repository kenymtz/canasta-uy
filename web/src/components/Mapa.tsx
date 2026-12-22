import {
  AttributionControl,
  type ExpressionSpecification,
  type FilterSpecification,
  type GeoJSONSource,
  type LayerSpecification,
  Map as MapaML,
  Marker,
  NavigationControl,
  type Point,
  setWorkerUrl,
} from "maplibre-gl";
import urlWorker from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { useEffect, useRef, useState } from "react";

import type { Feature, FeatureCollection, Point as PuntoGeo, Polygon } from "geojson";

import { api, type Comercio, type ResultadoComercio } from "../lib/api";
import { contar, formatoPlata } from "../lib/formato";
import { circulo, limitesCirculo } from "../lib/geo";
import { rutaPublica } from "../lib/rutas";
import { temaActual } from "../lib/tema";
import type { Ubicacion } from "../store/canasta";

// MapLibre dibuja en un proceso aparte (worker). Vite reempaqueta la librería y rompe la ruta
// relativa a ese archivo, así que se la indicamos explícitamente. "?worker&url" arma el
// worker junto con lo que importa (maplibre-gl-shared.mjs); con "?url" solo, la versión
// compilada copiaba el archivo suelto y el mapa no cargaba.
setWorkerUrl(urlWorker);

// Estilos gratuitos y sin clave de OpenFreeMap (datos de OpenStreetMap)
const ESTILOS = {
  claro: "https://tiles.openfreemap.org/styles/positron",
  oscuro: "https://tiles.openfreemap.org/styles/dark",
};
// Uruguay entero: así arranca el mapa, antes de elegir ubicación
const URUGUAY: [[number, number], [number, number]] = [
  [-58.45, -35.0],
  [-53.1, -30.1],
];
// Hasta dónde se puede mover el mapa. El margen es amplio porque en una pantalla angosta y alta
// Uruguay entero entra recién con bastante espacio arriba y abajo
const LIMITES_URUGUAY: [[number, number], [number, number]] = [
  [-64, -38.5],
  [-47.5, -26.5],
];
const MAX_ETIQUETAS = 15; // con más, el mapa se vuelve ilegible

// Contorno de Uruguay y de sus 19 departamentos (geoBoundaries, a partir de OpenStreetMap,
// licencia ODbL), guardados en web/public/geo. El contorno sirve para dos cosas: armar una
// "máscara" (el mundo entero con un agujero con la forma de Uruguay) que oscurece lo de
// afuera, y mostrar solo los nombres de lugares que están dentro del país.
// Es un adorno: si no se puede bajar (null), el mapa se ve igual, sin la máscara.
const PAIS: Promise<Polygon | null> = fetch(rutaPublica("geo/uruguay.geojson"))
  .then((r) => r.json())
  .then((fc: FeatureCollection<Polygon>) => fc.features[0].geometry)
  .catch(() => null);

const mascara = (pais: Polygon): Feature<Polygon> => ({
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [-180, -85],
        [180, -85],
        [180, 85],
        [-180, 85],
        [-180, -85],
      ],
      pais.coordinates[0],
    ],
  },
});

interface Props {
  ubicacion: Ubicacion | null;
  radioKm: number;
  resultados: ResultadoComercio[];
  seleccionado: number | null;
  onSeleccionar: (establecimientoId: number) => void;
  /** Un toque en el mapa, con el comercio que haya en ese lugar */
  onTocar: (lat: number, lon: number, establecimientoId: number | null) => void;
}

const oscuro = () => temaActual() === "oscuro";
const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const token = (nombre: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();

const VACIO: FeatureCollection = { type: "FeatureCollection", features: [] };
const NINGUNO: FilterSpecification = ["==", ["get", "nombre"], ""];

const puntos = (comercios: Array<{ establecimiento_id: number; lat: number; lon: number }>): FeatureCollection => ({
  type: "FeatureCollection",
  features: comercios.map((c) => ({
    type: "Feature",
    properties: { id: c.establecimiento_id },
    geometry: { type: "Point", coordinates: [c.lon, c.lat] },
  })),
});

/** Un valor que cambia con el zoom: conZoom([6, 0.7], [11, 0]) va de 0,7 a 0 al acercarse. */
const conZoom = (...paradas: Array<[zoom: number, valor: number]>): ExpressionSpecification => [
  "interpolate",
  ["linear"],
  ["zoom"],
  ...paradas.flat(),
];

const MARGEN_TOQUE = 12; // los puntos miden 9 px: con el dedo se acierta cerca, no justo encima

/** El comercio más cercano al lugar que se tocó, si hay alguno a mano. */
function comercioEn(mapa: MapaML, { x, y }: Point): number | null {
  if (!mapa.getLayer("comercios")) return null;
  const cerca = mapa.queryRenderedFeatures(
    [
      [x - MARGEN_TOQUE, y - MARGEN_TOQUE],
      [x + MARGEN_TOQUE, y + MARGEN_TOQUE],
    ],
    { layers: ["comercios"] },
  );
  let mejor: number | null = null;
  let distancia = Infinity;
  for (const { geometry, properties } of cerca) {
    const p = mapa.project((geometry as PuntoGeo).coordinates as [number, number]);
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < distancia) [mejor, distancia] = [properties.id as number, d];
  }
  return mejor;
}

/**
 * Pinta el mapa base con los colores de la web y agrega las capas propias. El contorno del país
 * llega después: para entonces el mapa puede haberse cerrado, y tocarlo daría error.
 */
function prepararEstilo(mapa: MapaML, sigueEnPantalla: () => boolean) {
  const base = mapa.getStyle().layers;
  const fondo = token("--color-fondo");
  const tinta = token("--color-tinta");
  const tomate = token("--color-tomate");

  for (const { id, type } of base) {
    if (type === "background") mapa.setPaintProperty(id, "background-color", fondo);
    if (id === "water") mapa.setPaintProperty(id, "fill-color", oscuro() ? "#16364a" : token("--color-celeste"));
    if (/park|wood/.test(id)) mapa.setPaintProperty(id, "fill-color", oscuro() ? "#1f3b2c" : "#dcebd0");
    if (type === "symbol") {
      mapa.setPaintProperty(id, "text-color", tinta);
      mapa.setPaintProperty(id, "text-halo-color", token("--color-panel"));
    }
    // Los límites del mapa base son grises y punteados; se reemplazan por los propios
    if (id.startsWith("boundary")) mapa.setLayoutProperty(id, "visibility", "none");
  }

  mapa.addSource("mascara", { type: "geojson", data: VACIO });
  mapa.addSource("departamentos", { type: "geojson", data: rutaPublica("geo/departamentos.geojson") });
  mapa.addSource("uruguay", { type: "geojson", data: rutaPublica("geo/uruguay.geojson") });
  mapa.addSource("todos", { type: "geojson", data: VACIO });
  mapa.addSource("radio", { type: "geojson", data: VACIO });
  mapa.addSource("comercios", { type: "geojson", data: VACIO });

  // De abajo hacia arriba. Todas van entre las calles y los nombres del mapa, para que ninguna
  // tape un nombre; solo los puntos de los comercios van encima
  const primerNombre = base[base.map((c) => c.type === "symbol").lastIndexOf(false) + 1]?.id;
  const nombres = base.filter((c) => c.type === "symbol").map((c) => c.id);
  const capas: LayerSpecification[] = [
    {
      id: "fuera-de-uruguay",
      type: "fill",
      source: "mascara",
      // Fuerte en la vista de país; se desvanece al acercarse a una ciudad, donde el contorno
      // simplificado ya no coincide exactamente con la costa o el río
      paint: { "fill-color": oscuro() ? "#0a1511" : "#ffffff", "fill-opacity": conZoom([6, 0.75], [9, 0.45], [11, 0]) },
    },
    {
      id: "departamento-elegido",
      type: "fill",
      source: "departamentos",
      filter: NINGUNO, // lo cambia el componente
      paint: { "fill-color": token("--color-rosa"), "fill-opacity": conZoom([6, 0.8], [9, 0.35], [11, 0]) },
    },
    {
      id: "zonas",
      type: "heatmap",
      source: "todos",
      layout: { visibility: "none" },
      paint: {
        // La mancha de cada comercio crece junto con el mapa
        "heatmap-radius": conZoom([5, 12], [8, 26], [11, 42], [14, 90]),
        "heatmap-intensity": conZoom([5, 0.35], [8, 0.35], [11, 0.2], [14, 0.3]),
        "heatmap-opacity": 0.8,
        // Los mismos colores que .escala-zonas en styles.css
        "heatmap-color": [
          "interpolate",
          ["linear"],
          ["heatmap-density"],
          0,
          "rgba(255, 179, 207, 0)",
          0.08,
          token("--color-rosa"),
          0.35,
          "#f7728f",
          0.65,
          tomate,
          1,
          "#6d0f1c",
        ],
      },
    },
    {
      id: "limites-departamentos",
      type: "line",
      source: "departamentos",
      paint: { "line-color": tinta, "line-opacity": conZoom([6, 0.35], [10, 0.2], [12, 0]), "line-width": 1 },
    },
    {
      id: "limite-elegido",
      type: "line",
      source: "departamentos",
      filter: NINGUNO,
      paint: { "line-color": tinta, "line-opacity": conZoom([8, 1], [10, 0]), "line-width": 2 },
    },
    {
      id: "limite-uruguay",
      type: "line",
      source: "uruguay",
      paint: { "line-color": tinta, "line-opacity": conZoom([6, 1], [10, 0]), "line-width": 2 },
    },
    { id: "radio-relleno", type: "fill", source: "radio", paint: { "fill-color": tomate, "fill-opacity": 0.05 } },
    { id: "radio-borde", type: "line", source: "radio", paint: { "line-color": tomate, "line-width": 2.5 } },
  ];
  for (const capa of capas) mapa.addLayer(capa, primerNombre);
  mapa.addLayer({
    id: "comercios",
    type: "circle",
    source: "comercios",
    paint: {
      "circle-radius": 4.5,
      "circle-color": tinta,
      "circle-stroke-color": token("--color-panel"),
      "circle-stroke-width": 1.5,
    },
  });

  // Solo los nombres de lugares dentro de Uruguay: se suma la condición "within" al filtro
  // que ya trae cada capa de texto del mapa base
  PAIS.then((pais) => {
    if (!pais || !sigueEnPantalla()) return;
    mapa.getSource<GeoJSONSource>("mascara")?.setData(mascara(pais));
    for (const id of nombres) {
      if (!mapa.getLayer(id)) continue;
      const filtro = mapa.getFilter(id);
      const dentro = ["within", { type: "Feature", properties: {}, geometry: pais }];
      mapa.setFilter(id, (filtro ? ["all", filtro, dentro] : dentro) as FilterSpecification);
    }
  });
}

/**
 * Oculta las etiquetas que se pisan con otra más importante. Vienen ordenadas de la más
 * conveniente a la menos; el comercio elegido (data-activo) va primero. Las ocultas siguen
 * viéndose como punto en la capa de comercios.
 */
function evitarSolapes(etiquetas: Marker[]) {
  const orden = [...etiquetas].sort(
    (a, b) => Number(b.getElement().dataset.activo === "true") - Number(a.getElement().dataset.activo === "true"),
  );
  const ocupadas: DOMRect[] = [];
  for (const marcador of orden) {
    const el = marcador.getElement();
    const r = el.getBoundingClientRect();
    const choca = ocupadas.some((o) => r.left < o.right + 4 && r.right > o.left - 4 && r.top < o.bottom + 2 && r.bottom > o.top - 2);
    // "" y no "visible": si el mapa entero está oculto, la etiqueta también tiene que estarlo
    el.style.visibility = choca ? "hidden" : "";
    if (!choca) ocupadas.push(r);
  }
}

export function Mapa({ ubicacion, radioKm, resultados, seleccionado, onSeleccionar, onTocar }: Props) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaML | null>(null);
  const [zonas, setZonas] = useState(false);
  const [comercios, setComercios] = useState<Comercio[]>([]);
  // Sube cada vez que el estilo termina de cargar (también tras un cambio de tema), para que
  // los efectos que usan las capas propias se vuelvan a aplicar
  const [listo, setListo] = useState(0);
  const etiquetas = useRef<Marker[]>([]);
  const puntoUsuario = useRef<Marker | null>(null);
  // Vuelve a mostrar la zona elegida entera (al elegirla y cuando el mapa cambia de tamaño).
  // Abajo deja lugar para el botón de las zonas
  const encuadrar = useRef((_duracion: number) => {});
  // Las funciones del padre cambian en cada render; el mapa usa siempre la última
  const callbacks = useRef({ onSeleccionar, onTocar });
  callbacks.current = { onSeleccionar, onTocar };

  // Crear el mapa una sola vez
  useEffect(() => {
    if (!contenedor.current) return;
    const m = new MapaML({
      container: contenedor.current,
      style: oscuro() ? ESTILOS.oscuro : ESTILOS.claro,
      bounds: URUGUAY,
      fitBoundsOptions: { padding: 24 },
      maxBounds: LIMITES_URUGUAY,
      attributionControl: false,
    });
    m.addControl(new NavigationControl({ showCompass: false }), "top-right");
    m.addControl(
      new AttributionControl({ compact: true, customAttribution: "Límites: geoBoundaries (ODbL)" }),
      "top-left",
    );
    // Los créditos arrancan desplegados y en el celular tapan el zoom: se muestran plegados
    // (siguen a un toque en el ícono de información)
    m.once("style.load", () => contenedor.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show"));
    m.on("style.load", () => {
      prepararEstilo(m, () => mapa.current === m);
      setListo((n) => n + 1);
    });
    m.on("click", (e) => {
      // Un clic en una etiqueta de precio no cuenta como elegir punto
      if ((e.originalEvent.target as HTMLElement).closest("button")) return;
      callbacks.current.onTocar(e.lngLat.lat, e.lngLat.lng, comercioEn(m, e.point));
    });
    // Al mover o hacer zoom cambian las distancias en pantalla entre etiquetas
    m.on("moveend", () => evitarSolapes(etiquetas.current));
    m.on("resize", () => encuadrar.current(0));
    mapa.current = m;

    // Cuando cambia el tema (botón o sistema), el mapa cambia de estilo
    const observador = new MutationObserver(() => m.setStyle(oscuro() ? ESTILOS.oscuro : ESTILOS.claro, { diff: false }));
    observador.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });

    return () => {
      observador.disconnect();
      m.remove();
      mapa.current = null;
    };
  }, []);

  // Comercios dentro del radio
  useEffect(() => {
    if (!ubicacion) return setComercios([]);
    let vigente = true;
    api
      .comercios(ubicacion.lat, ubicacion.lon, radioKm)
      .then((c) => vigente && setComercios(c))
      .catch(() => vigente && setComercios([]));
    return () => {
      vigente = false;
    };
  }, [ubicacion, radioKm]);

  // Radio y punto del usuario; encuadra el círculo
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo) return;
    const fuente = m.getSource<GeoJSONSource>("radio");
    puntoUsuario.current?.remove();
    if (!ubicacion) {
      fuente?.setData(VACIO);
      encuadrar.current = (duration) => m.fitBounds(URUGUAY, { padding: 24, duration });
      return;
    }
    fuente?.setData(circulo(ubicacion.lat, ubicacion.lon, radioKm));
    const punto = document.createElement("div");
    punto.setAttribute("aria-label", "Tu ubicación");
    punto.className = "size-6 rounded-full border-[6px] border-tinta bg-panel";
    puntoUsuario.current = new Marker({ element: punto }).setLngLat([ubicacion.lon, ubicacion.lat]).addTo(m);
    const limites = limitesCirculo(ubicacion.lat, ubicacion.lon, radioKm);
    encuadrar.current = (duration) => m.fitBounds(limites, { padding: { top: 24, right: 24, bottom: 72, left: 24 }, duration });
    encuadrar.current(sinMovimiento() ? 0 : 700);
  }, [ubicacion, radioKm, listo]);

  // Resaltar el departamento elegido
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo) return;
    const filtro: ["==", ["get", string], string] = ["==", ["get", "nombre"], ubicacion?.departamento ?? ""];
    m.setFilter("departamento-elegido", filtro);
    m.setFilter("limite-elegido", filtro);
  }, [ubicacion?.departamento, listo]);

  // Comercios cercanos como puntos chicos; con las zonas prendidas molestan
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo) return;
    m.getSource<GeoJSONSource>("comercios")?.setData(puntos(zonas ? [] : comercios));
    // Con una canasta armada, los que no tienen ninguno de sus productos quedan más claros
    const conCanasta = resultados.map((r) => r.establecimiento_id);
    m.setPaintProperty(
      "comercios",
      "circle-opacity",
      conCanasta.length > 0 ? ["case", ["in", ["get", "id"], ["literal", conCanasta]], 1, 0.3] : 1,
    );
  }, [comercios, resultados, zonas, listo]);

  // Zonas con más comercios: los de todo el país, no solo los del radio
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo) return;
    m.setLayoutProperty("zonas", "visibility", zonas ? "visible" : "none");
    evitarSolapes(etiquetas.current);
    if (!zonas) return;
    let vigente = true;
    api
      .todosLosComercios()
      .then((todos) => {
        if (vigente) m.getSource<GeoJSONSource>("todos")?.setData(puntos(todos));
      })
      .catch(() => vigente && setZonas(false));
    return () => {
      vigente = false;
    };
  }, [zonas, listo]);

  // Etiquetas con el total de cada comercio cotizado
  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    for (const e of etiquetas.current) e.remove();
    etiquetas.current = [];
    const posicion = new Map(comercios.map((c) => [c.establecimiento_id, c]));
    // Los más convenientes y, si está más abajo en la lista, también el elegido
    const conEtiqueta = resultados.filter((r, i) => i < MAX_ETIQUETAS || r.establecimiento_id === seleccionado);
    conEtiqueta.forEach((r, i) => {
      const c = posicion.get(r.establecimiento_id);
      if (!c) return;
      // Un comercio incompleto parece más barato solo porque le faltan cosas: en lugar del
      // precio, la etiqueta dice cuántos productos le faltan
      const completo = r.cobertura === 1;
      const faltan = r.productos_pedidos - r.productos_con_precio;
      const boton = document.createElement("button");
      boton.type = "button";
      boton.textContent = completo ? formatoPlata(r.total) : `${faltan === 1 ? "Falta" : "Faltan"} ${faltan}`;
      boton.setAttribute(
        "aria-label",
        completo ? `${r.comercio}: ${formatoPlata(r.total)}` : `${r.comercio}: no tiene ${contar(faltan, "producto")}`,
      );
      boton.dataset.activo = String(r.establecimiento_id === seleccionado);
      boton.className = [
        "etiqueta precio numeros cursor-pointer",
        // Con las zonas prendidas queda solo la etiqueta del mejor, para no taparlas
        i > 0 ? "group-data-[zonas=true]:hidden" : "",
        i === 0 && completo
          ? "bg-tomate px-3 py-1.5 text-[24px] leading-none text-white [--punta:var(--color-tomate)]"
          : completo
            ? "bg-tinta px-2 py-1 text-[16px] leading-tight text-panel [--punta:var(--color-tinta)]"
            : "bg-panel px-2 py-1 text-[15px] leading-tight text-tinta [--punta:var(--color-panel)]",
        r.establecimiento_id === seleccionado ? "outline-2 outline-offset-2 outline-tinta" : "",
      ].join(" ");
      boton.addEventListener("click", () => callbacks.current.onSeleccionar(r.establecimiento_id));
      // El mejor queda arriba de los demás
      boton.style.zIndex = String(MAX_ETIQUETAS - i);
      etiquetas.current.push(new Marker({ element: boton, anchor: "bottom", offset: [0, -6] }).setLngLat([c.lon, c.lat]).addTo(m));
    });
    requestAnimationFrame(() => evitarSolapes(etiquetas.current));
  }, [resultados, comercios, seleccionado]);

  return (
    <div className="relative h-full w-full">
      <div ref={contenedor} data-zonas={zonas} className="group h-full w-full" />
      <div className="absolute bottom-3 left-3 z-20 overflow-hidden rounded-xl border-2 border-tinta bg-panel">
        <button
          type="button"
          role="switch"
          aria-checked={zonas}
          onClick={() => setZonas(!zonas)}
          className="flex h-11 items-center gap-3 px-3 text-[14px] font-bold hover:bg-fondo"
        >
          <span className={`flex h-6 w-10 items-center rounded-full p-1 transition-colors ${zonas ? "bg-tomate" : "bg-tinta-suave"}`} aria-hidden>
            <span className={`size-4 rounded-full bg-white transition-transform duration-200 ${zonas ? "translate-x-4" : ""}`} />
          </span>
          Zonas con más comercios
        </button>
        {zonas && (
          <div className="aparecer flex items-center gap-2 px-3 pb-3 text-[13px] font-medium">
            Menos
            <span className="escala-zonas h-3 flex-1 rounded-full" aria-hidden />
            Más
          </div>
        )}
      </div>
    </div>
  );
}

