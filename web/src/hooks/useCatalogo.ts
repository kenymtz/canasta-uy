import { useEffect, useMemo, useState } from "react";

import { api, type Ciudad, type Generico } from "../lib/api";

interface Datos {
  ultimoPrecio: string;
  ciudades: Ciudad[];
  genericos: Generico[];
}

export interface Catalogo extends Datos {
  fase: "cargando" | "listo" | "error";
  genericosPorNombre: Map<string, Generico>;
  reintentar: () => void;
}

const VACIO: Datos = { ultimoPrecio: "", ciudades: [], genericos: [] };

/** Lo que la web necesita para arrancar: ciudades, productos y fecha de los precios. */
export function useCatalogo(): Catalogo {
  const [datos, setDatos] = useState<Datos>(VACIO);
  const [fase, setFase] = useState<Catalogo["fase"]>("cargando");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    setFase("cargando");
    Promise.all([api.salud(), api.ciudades(), api.genericos()])
      .then(([salud, ciudades, genericos]) => {
        if (!vigente) return;
        setDatos({ ultimoPrecio: salud.ultimo_precio, ciudades, genericos });
        setFase("listo");
      })
      .catch(() => vigente && setFase("error"));
    return () => {
      vigente = false;
    };
  }, [intento]);

  const genericosPorNombre = useMemo(() => new Map(datos.genericos.map((g) => [g.nombre, g])), [datos]);
  return { ...datos, fase, genericosPorNombre, reintentar: () => setIntento((n) => n + 1) };
}
