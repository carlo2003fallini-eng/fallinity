export const MEZZO_IMAGES = {
  grande: "/manus-storage/public/off104-trattore-grande_4c49740f.webp",
  medio: "/manus-storage/public/off104-trattore-medio_0f36ee33.webp",
  piccolo: "/manus-storage/public/off104-trattore-piccolo_4185f321.webp",
  aratro: "/manus-storage/public/off104-aratro_9dda8e9e.webp",
  botte: "/manus-storage/public/off104-botte_f33c87f3.webp",
  caricatore: "/manus-storage/public/off104-caricatore_027cb053.webp",
  falciatrice: "/manus-storage/public/off104-falciatrice_f4cde478.webp",
  mietitrebbia: "/manus-storage/public/off104-mietitrebbia_54bad464.webp",
  piantatrice: "/manus-storage/public/off104-piantatrice_e081d86e.webp",
  pressa: "/manus-storage/public/off104-pressa_dd9d711f.webp",
  rimorchio: "/manus-storage/public/off104-rimorchio_4045dc8b.webp",
  seminatrice: "/manus-storage/public/off104-seminatrice_43c32389.webp",
  spandiconcime: "/manus-storage/public/off104-spandiconcime_f9bb9831.webp",
  telescopico: "/manus-storage/public/off104-telescopico_95c001f7.webp",
  trincia: "/manus-storage/public/off104-trincia_891f0dce.webp",
} as const;

export type MezzoVisivo = {
  nome: string;
  categoria?: string | null;
  modello?: string | null;
  foto?: string | null;
};

type Tipo = keyof typeof MEZZO_IMAGES;
const normalizza = (s?: string | null) => (s ?? "").normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Prima gli attrezzi specifici, poi le famiglie: una rotopressa può appartenere
// alla categoria Fienagione e un pianale per rotoballe rimane un rimorchio.
const tipi: [RegExp, Tipo][] = [
  [/\b(trinciacaric|trincia foragg|trincia semovent|mietitrebb\w* (?:da |per )?foragg|forage harvester|jaguar)/, "trincia"],
  [/\b(mietitreb|trebbia|raccoglitor|raccoglitric|combine harvester|lexion)/, "mietitrebbia"],
  [/\b(telescopic|sollevator|telehandler|manitou|merlo|multifarmer)/, "telescopico"],
  [/\b(caricator\w* frontal|pal\w* frontal|front loader|pala meccanic|benna)/, "caricatore"],
  [/\b(bott[ei]|carrobott|cistern|spandiliquam|liquam|autobott|tecnologia fertilizzante|irroratric|atomizzator)/, "botte"],
  [/\b(spandi ?concim|spandi ?letam|spandi ?fertil|distribut\w* (?:di )?concim)/, "spandiconcime"],
  [/\b(piantatric|trapiantatric|piantapatat|semina\w* (?:di |da |a )?precision|semina\w* pneumatic|semina\w* monogerme)/, "piantatrice"],
  [/\b(seminatric|seminator|semina\b)/, "seminatrice"],
  [/\b((?:semi ?)?rimorchi(?:o|ett[oi])?\b|trailer\b|carrell[oi]\b(?! elevator)|pianal|casson|dumper|carro (?:trasport|ribalt|autocaric|miscelator|unifeed))/, "rimorchio"],
  [/\b(roto ?press|press[ae]|imballatric|imballator|rotoball|fasciatric|tecnologia (?:per )?(?:le )?balle|impagliatric)/, "pressa"],
  [/\b(falcia|falce|barra falci|volta ?fien|andanator|ranghinator|spandifien|trinciatric|trinciastocch|trincia\b)/, "falciatrice"],
  [/\b(aratr|aratur|erpic|ripuntator|coltivator|dissodator|fresatric|vibrocoltivator|ripper)/, "aratro"],
];
const famiglie: [RegExp, Tipo][] = [
  [/\b(fienagione|sfalcio|gestione residui)/, "falciatrice"],
  [/\b(concimazione|fertilizzazione)/, "spandiconcime"],
  [/\b(trasporto|carri|carro)/, "rimorchio"],
  [/\b(?:minima lavorazione|lavorazione (?:del )?terren)/, "aratro"],
  [/\b(difesa colture|trattament)/, "botte"],
  [/\b(gestione stalla|caricatore|movimentazione|lama raschiatrice)/, "caricatore"],
];

function taglia(testo: string): Tipo {
  if (/\b(grand[ei]|pesant[ei]|alta potenza)\b/.test(testo)) return "grande";
  if (/\b(piccol[oi]|compatt[oi]|frutteto|vigneto|mini)\b/.test(testo)) return "piccolo";
  if (/\bmedi[oi]\b/.test(testo)) return "medio";
  // Soglie illustrative solo per potenze con unità indicata, mai per il numero di modello.
  const cv = Number(testo.match(/\b(\d{2,3})\s*(?:cv|hp)\b/)?.[1]);
  return cv >= 150 ? "grande" : cv <= 110 ? "piccolo" : "medio";
}

function tipoMezzo({ nome, categoria, modello }: MezzoVisivo): Tipo | undefined {
  const name = normalizza(nome), group = normalizza(categoria), model = normalizza(modello);
  const testo = `${name} ${group} ${model}`;
  const trattore = (value: string) => /\b(?:trattor[ei]|trattric[ei]|tractor|minitrattor[ei])\b/.test(value)
    && !/\b(?:per|da) (?:il )?trattore\b/.test(value);
  if (trattore(name)) return taglia(testo);
  for (const value of [name, group, model]) {
    const tipo = tipi.find(([pattern]) => pattern.test(value));
    if (tipo) return tipo[1];
    if (trattore(value)) return taglia(testo);
  }
  return famiglie.find(([pattern]) => pattern.test(testo))?.[1];
}

export function immagineMezzo(mezzo: MezzoVisivo): string | undefined {
  const tipo = tipoMezzo(mezzo);
  return tipo && MEZZO_IMAGES[tipo];
}

export type IconaMezzo = "rimorchio" | "attrezzatura";

export function iconaMezzo(mezzo: MezzoVisivo): IconaMezzo | undefined {
  const tipo = tipoMezzo(mezzo);
  if (tipo === "grande" || tipo === "medio" || tipo === "piccolo" ||
      tipo === "mietitrebbia" || tipo === "trincia" || tipo === "telescopico") return;
  const testo = normalizza(`${mezzo.nome} ${mezzo.categoria ?? ""} ${mezzo.modello ?? ""}`);
  if (/\b(?:semovent[ei]|carrell[oi] elevator\w*|autobott[ei])\b/.test(testo)) return;
  // Un carro miscelatore usa la foto di un carro, ma è un attrezzo di stalla.
  if (/\b(?:miscelator\w*|unifeed|desilator\w*)\b/.test(testo)) return "attrezzatura";
  if (tipo === "rimorchio") return "rimorchio";
  if (tipo || /\b(?:attrezz[oi]|attrezzatur[ae]|implement[oi]|trainat[oaie]|portat[oaie]|rull[oi]|zappatric[ei]|sarchiatric[ei]|trinciatutt[oi]|estirpator[ei])\b/.test(testo)) {
    return "attrezzatura";
  }
}
