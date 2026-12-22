import { useEffect, useState } from "react";

import { type Vista, vistaDelHash, vistaInicial } from "../lib/vistas";

/** La vista actual según la dirección. Para cambiarla alcanza con un enlace: href="#canasta". */
export function useVista(hayUbicacion: boolean, hayProductos: boolean): Vista {
  const [vista, setVista] = useState(() =>
    vistaInicial({ hash: location.hash, search: location.search, hayUbicacion, hayProductos }),
  );

  useEffect(() => {
    // La primera vista también queda en la dirección, para poder volver a ella con "atrás"
    if (!vistaDelHash(location.hash)) history.replaceState(history.state, "", `#${vista}`);
    const alCambiar = () => {
      const nueva = vistaDelHash(location.hash);
      if (nueva) setVista(nueva);
    };
    addEventListener("hashchange", alCambiar);
    return () => removeEventListener("hashchange", alCambiar);
  }, []);

  return vista;
}
