import { moduleMatches, type AccessModuleKey } from "./access";

export type AccessoRapidi = {
  isCompanyAdmin: boolean;
  modules: readonly string[];
};
export type Visita = { path: string; count: number; last: number };
const feed = "azienda.stalla.alimentazione";
const workshop = "azienda.officina";

// L'ordine del catalogo riempie gli spazi ancora senza storico. Non simula visite.
const sezioni = [
  {
    path: "/stalla/dati-latte",
    label: "Dati stalla",
    modules: ["azienda.stalla.dati_latte"],
  },
  {
    path: "/stalla/gruppi",
    label: "Gruppi",
    modules: ["azienda.stalla.gruppi"],
  },
  { path: "/alimentazione/razioni", label: "Razioni", modules: [feed] },
  { path: "/officina/mezzi", label: "Mezzi", modules: [workshop] },
  { path: "/officina/interventi", label: "Interventi", modules: [workshop] },
  {
    path: "/stalla/animali",
    label: "Tutti gli animali",
    modules: ["azienda.stalla.gruppi"],
  },
  {
    path: "/stalla/vitelli",
    label: "Vitelli",
    modules: ["azienda.stalla.vitelli"],
  },
  {
    path: "/stalla/riproduzione",
    label: "Riproduzione",
    modules: ["azienda.stalla.gravidanze", "azienda.stalla.sincronizzazioni"],
  },
  {
    path: "/stalla/sanita",
    label: "Sanità",
    modules: ["azienda.stalla.zoppie"],
  },
  {
    path: "/alimentazione/distribuzione",
    label: "Operatore razioni",
    modules: [feed],
  },
  { path: "/alimentazione/alimenti", label: "Alimenti", modules: [feed] },
  { path: "/alimentazione/analisi", label: "Analisi razioni", modules: [feed] },
  {
    path: "/alimentazione/confronto",
    label: "Confronto alimenti",
    modules: [feed],
  },
  {
    path: "/officina/operatore",
    label: "Operatore officina",
    modules: [workshop],
  },
  { path: "/officina/ricambi", label: "Ricambi", modules: [workshop] },
] as const satisfies readonly {
  path: string;
  label: string;
  modules: readonly AccessModuleKey[];
}[];

export type PercorsoRapido = (typeof sezioni)[number]["path"];
export function puoAprire(path: string, access: AccessoRapidi) {
  const section = sezioni.find(item => item.path === path);
  return (
    !!section &&
    (access.isCompanyAdmin ||
      section.modules.some(key =>
        access.modules.some(m => moduleMatches(key, m))
      ))
  );
}

export function piuUsate(
  access: AccessoRapidi,
  visite: readonly Visita[] = []
) {
  const stats = new Map(visite.filter(v => v.count > 0).map(v => [v.path, v]));
  return sezioni
    .filter(item => puoAprire(item.path, access))
    .sort((a, b) => {
      const x = stats.get(a.path),
        y = stats.get(b.path);
      return (
        (y?.count ?? 0) - (x?.count ?? 0) || (y?.last ?? 0) - (x?.last ?? 0)
      );
    })
    .slice(0, 5);
}
