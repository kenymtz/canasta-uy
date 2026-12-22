import { Package } from "@phosphor-icons/react";
import { type CSSProperties, useState } from "react";

import { rutaFoto } from "../lib/fotos";

interface Props {
  nombre: string;
  className: string;
  style?: CSSProperties;
}

/** La foto de un producto, apoyada abajo. Es decorativa: el nombre siempre va escrito al lado. */
export function Foto({ nombre, className, style }: Props) {
  const [falta, setFalta] = useState(false);
  // Un producto nuevo puede llegar en los datos antes que su foto
  if (falta) return <Package weight="fill" className={`aspect-square opacity-30 ${className}`} style={style} aria-hidden />;
  return (
    <img
      src={rutaFoto(nombre)}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFalta(true)}
      style={style}
      className={`object-contain object-bottom ${className}`}
    />
  );
}
