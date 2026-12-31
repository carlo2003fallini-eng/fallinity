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
  voltafieno: "/manus-storage/public/async-images/Dvp9yuczS7RR9obJKbwICB/image-2.webp",
  andanatore: "/manus-storage/public/async-images/Dvp9yuczS7RR9obJKbwICB/image-3.webp",
  pianale: "/manus-storage/public/async-images/Dvp9yuczS7RR9obJKbwICB/image-4.webp",
  trattorePala: "/manus-storage/public/async-images/Dvp9yuczS7RR9obJKbwICB/image-5.webp",
  dischi: "/manus-storage/public/async-images/JMkkMCy0jkfA8yssIWfQ78/image-1.webp",
  coltivatore: "/manus-storage/public/async-images/JMkkMCy0jkfA8yssIWfQ78/image-2.webp",
  rullo: "/manus-storage/public/async-images/JMkkMCy0jkfA8yssIWfQ78/image-3.webp",
  irroratrice: "/manus-storage/public/async-images/JMkkMCy0jkfA8yssIWfQ78/image-4.webp",
  trinciatrice: "/manus-storage/public/async-images/JMkkMCy0jkfA8yssIWfQ78/image-5.webp",
  miscelatore: "/manus-storage/public/async-images/TH618bdCdKpjwfiAkdAxdJ/image-1.webp",
  spandiletame: "/manus-storage/public/async-images/TH618bdCdKpjwfiAkdAxdJ/image-2.webp",
  impagliatrice: "/manus-storage/public/async-images/TH618bdCdKpjwfiAkdAxdJ/image-3.webp",
  lama: "/manus-storage/public/async-images/TH618bdCdKpjwfiAkdAxdJ/image-4.webp",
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

// La forma dell'attrezzo conta più del materiale: pianale per rotoballe non è una pressa,
// carro miscelatore non è un rimorchio e un voltafieno non è una falciatrice.
const tipi: [RegExp, Tipo][] = [
  [/\b(trinciacaric|trincia foragg|trincia(?:tric[ei])? semovent|mietitrebb\w* (?:da |per )?foragg|forage harvester|jaguar)/, "trincia"],
  [/\b(mietitreb|trebbia|raccoglitor|raccoglitric|combine harvester|lexion)/, "mietitrebbia"],
  [/\b(telescopic|sollevator|telehandler|manitou|merlo|multifarmer)/, "telescopico"],
  [/\b(pianal|porta ?(?:roto)?ball|(?:rimorchi|carr|carrell)\w* (?:da |per |trasporto )?(?:roto)?ball)/, "pianale"],
  [/\b(miscelator|uni ?feed|desilator|carro miscela|mixer wagon)/, "miscelatore"],
  [/\b(spandi ?letam|spandi ?stallatic|distribut\w* (?:di )?letam)/, "spandiletame"],
  [/\b(impagliatr|soffia ?pagli|distribut\w* (?:di )?paglia)/, "impagliatrice"],
  [/\b(lam[ae] (?:da |per )?(?:raschi|pulizia|livell)|raschiator|raschiatric|spingi ?letam)/, "lama"],
  [/\b(caricator\w* frontal|pal\w* frontal|front loader|pala meccanic|benna)/, "caricatore"],
  [/\b(irroratr|polverizzatr|barr[ae] (?:da |per )?(?:diserb|trattament)|bott[ei] (?:da |per )?diserb|sprayer)/, "irroratrice"],
  [/\b(bott[ei]|carrobott|cistern|spandiliquam|liquam|autobott|tecnologia fertilizzante|atomizzator)/, "botte"],
  [/\b(spandi ?concim|spandi ?fertil|distribut\w* (?:di )?concim)/, "spandiconcime"],
  [/\b(volta ?fien|spandi ?fien|gira ?fien|tedder)/, "voltafieno"],
  [/\b(andanator|ranghinator|rastrell\w* rotant|giroandanator|rotary rake)/, "andanatore"],
  [/\b(trinciatric|trinciastocch|trinciatutt|trincia ?erb|trincia\b|flail mower)/, "trinciatrice"],
  [/\b(piantatric|trapiantatric|piantapatat|semina\w* (?:di |da |a )?precision|semina\w* pneumatic|semina\w* monogerme)/, "piantatrice"],
  [/\b(seminatric|seminator)/, "seminatrice"],
  [/\b(erpic[ei] (?:a |con )?disch|dischier|frangizoll|disc harrow|discator)/, "dischi"],
  [/\b((?:vibro)?coltivator|ripuntator|dissodator|ripper|grubber)/, "coltivatore"],
  [/\b(rull[oi]\b|cambridge\b|costipator)/, "rullo"],
  [/\b((?:semi ?)?rimorchi(?:o|ett[oi])?\b|trailer\b|carrell[oi]\b(?! elevator)|casson|dumper|carro (?:trasport|ribalt|autocaric))/, "rimorchio"],
  [/\b(roto ?press|press[ae]|imballatric|imballator|rotoball|fasciatric|tecnologia (?:per )?(?:le )?balle)/, "pressa"],
  [/\b(falcia|falce|barra falci)/, "falciatrice"],
  [/\b(aratr|aratur)/, "aratro"],
];
const famiglie: [RegExp, Tipo][] = [
  [/\b(fienagione|sfalcio)/, "falciatrice"],
  [/\bgestione residui/, "trinciatrice"],
  [/\b(concimazione|fertilizzazione)/, "spandiconcime"],
  [/\b(trasporto|carri|carro)/, "rimorchio"],
  [/\b(minima lavorazione|lavorazione (?:del )?terren|erpic)/, "dischi"],
  [/\bsemina\b/, "seminatrice"],
  [/\b(difesa colture|trattament|diserbo)/, "irroratrice"],
  [/\bgestione stalla/, "miscelatore"],
  [/\b(caricatore|movimentazione)/, "caricatore"],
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
  for (const value of [name, group, model]) {
    if (trattore(value)) {
      if (/\b(?:caricator[ei]|pala frontale|(?:con|c) pala|front loader)\b/.test(testo)) return "trattorePala";
      return taglia(testo);
    }
    // Per l'erpice rotante è più fedele il pittogramma che una fila di dischi.
    if (/\berpic[ei] rotant[ei]\b/.test(value)) return;
    const tipo = tipi.find(([pattern]) => pattern.test(value));
    if (tipo) return tipo[1];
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
  if (tipo === "grande" || tipo === "medio" || tipo === "piccolo" || tipo === "trattorePala" ||
      tipo === "mietitrebbia" || tipo === "trincia" || tipo === "telescopico") return;
  const testo = normalizza(`${mezzo.nome} ${mezzo.categoria ?? ""} ${mezzo.modello ?? ""}`);
  if (/\b(?:semovent[ei]|carrell[oi] elevator\w*|autobott[ei])\b/.test(testo)) return;
  if (tipo === "rimorchio" || tipo === "pianale") return "rimorchio";
  if (tipo || /\b(?:attrezz[oi]|attrezzatur[ae]|implement[oi]|trainat[oaie]|portat[oaie]|erpic[ei]|rull[oi]|zappatric[ei]|sarchiatric[ei]|trinciatutt[oi]|estirpator[ei]|fresatric[ei])\b/.test(testo)) {
    return "attrezzatura";
  }
}
