import { WarningCircle } from "@phosphor-icons/react";

export function MensajeError({ children }: { children: string }) {
  return (
    <p className="flex gap-1.5 text-[14px] leading-snug text-alerta" role="alert">
      <WarningCircle size={18} className="shrink-0" aria-hidden />
      {children}
    </p>
  );
}
