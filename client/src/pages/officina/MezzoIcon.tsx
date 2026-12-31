import React from "react";
import { C } from "./shared";
import { iconaMezzo, immagineMezzo, type IconaMezzo, type MezzoVisivo } from "./mezzoImages";

/** Simboli di famiglia: non sono pulsanti né allegati del mezzo. */
export function MezzoIcon({ tipo, size = 22 }: { tipo: IconaMezzo; size?: number }) {
  const rimorchio = tipo === "rimorchio";
  const label = rimorchio ? "Rimorchio" : "Attrezzatura agricola";
  return <svg viewBox="0 0 32 28" width={size} height={size} role="img" aria-label={label}
    data-icona-mezzo={tipo} className="shrink-0" fill="none" stroke="currentColor"
    strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"
    style={{ color: rimorchio ? C.gold : C.green }}>
    <title>{label}</title>
    {rimorchio ? <>
      <path d="M5 4h25l-2 12H8L5 4Z" fill="currentColor" fillOpacity=".14" />
      <path d="M13 7v6m8-6v6M2 19h7l2-3m6 4h2" />
      <circle cx="13" cy="20" r="3.5" /><circle cx="23" cy="20" r="3.5" />
    </> : <>
      <path d="M2 11h28M9 11l6-8h2l6 8M5 11l2 5m8-5 2 5m8-5 2 5" />
      {[6, 16, 26].map(x => <ellipse key={x} cx={x} cy="20" rx="3.2" ry="5"
        transform={`rotate(27 ${x} 20)`} fill="currentColor" fillOpacity=".18" />)}
    </>}
  </svg>;
}

export function NomeMezzo({ mezzo, label = mezzo.nome, centered = false }: {
  mezzo: MezzoVisivo; label?: string; centered?: boolean;
}) {
  const tipo = iconaMezzo(mezzo);
  if (!tipo || (!mezzo.foto?.trim() && !immagineMezzo(mezzo))) return <>{label}</>;
  return <span className={`flex min-w-0 items-center gap-1.5 ${centered ? "justify-center" : ""}`}>
    <MezzoIcon tipo={tipo} />
    <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
  </span>;
}
