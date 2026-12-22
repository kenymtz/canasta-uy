import { GoogleLogo } from "@phosphor-icons/react";
import { useState } from "react";

import { nube } from "../lib/nube";
import { useCompras } from "../store/compras";
import { Confirmar } from "./Confirmar";
import { botonSecundario, botonTexto, enlace } from "./estilos";
import { MensajeError } from "./MensajeError";

const privacidad = (
  <a href={`${import.meta.env.BASE_URL}privacidad.html`} className={enlace}>
    política de privacidad
  </a>
);

/**
 * Cuenta opcional: sin sesión, explica que el historial queda en el teléfono y ofrece entrar
 * con Google; con sesión, permite salir o borrar la cuenta con todas sus compras.
 */
export function Cuenta() {
  const { usuario, sincronizando, errorNube } = useCompras();
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [borrando, setBorrando] = useState(false);

  async function hacer(accion: () => Promise<void>) {
    setError(null);
    setOcupado(true);
    try {
      await accion();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  const aviso = error ?? (usuario && errorNube);
  return (
    <section aria-labelledby="titulo-cuenta" className="flex flex-col items-start gap-4">
      <h2 id="titulo-cuenta" className="w-full border-b border-tinta pb-3 text-[22px] font-semibold tracking-[-0.03em]">
        Tu cuenta
      </h2>

      {!usuario ? (
        <>
          <p className="text-[15px] leading-snug">
            Es opcional. Sin cuenta, tus compras quedan guardadas solo en este teléfono. Si entrás, las tenés en
            cualquier dispositivo y no las perdés.
          </p>
          <button type="button" className={botonSecundario} disabled={ocupado} onClick={() => hacer(nube.entrarConGoogle)}>
            <GoogleLogo size={18} weight="bold" aria-hidden />
            Entrar con Google
          </button>
          <p className="text-[14px] leading-snug text-tinta-suave">
            Al entrar aceptás la {privacidad}. Las compras que ya guardaste en este teléfono se suman a tu cuenta.
          </p>
        </>
      ) : (
        <>
          <p className="text-[15px] leading-snug">
            Entraste como <strong className="font-semibold">{usuario.email ?? usuario.nombre}</strong>. Tus compras se
            guardan en tu cuenta.{sincronizando && " Sincronizando..."}
          </p>
          {borrando ? (
            <Confirmar
              pregunta="Se borran tu cuenta y todas las compras guardadas en ella. No se puede deshacer."
              accion="Sí, borrar todo"
              ocupado={ocupado}
              onSi={() => hacer(nube.borrarCuenta)}
              onNo={() => setBorrando(false)}
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              <button type="button" className={botonSecundario} disabled={ocupado} onClick={() => hacer(nube.salir)}>
                Cerrar sesión
              </button>
              <button type="button" className={`${botonTexto} h-11`} onClick={() => setBorrando(true)}>
                Borrar mi cuenta
              </button>
            </div>
          )}
          <p className="text-[14px] leading-snug text-tinta-suave">
            Al cerrar sesión, tus compras se quitan de este teléfono y quedan en tu cuenta. Leé la {privacidad}.
          </p>
        </>
      )}
      {aviso && <MensajeError>{aviso}</MensajeError>}
    </section>
  );
}
