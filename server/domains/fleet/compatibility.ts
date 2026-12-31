type Mezzo = {
  id: string;
  nome: string;
  codice?: string | null;
  marca?: string | null;
  modello?: string | null;
  categoria?: string | null;
};

type Ricambio = {
  nome: string;
  compatibilita?: string | null;
  reparto?: string | null;
  famiglia?: string | null;
  sottocategoria?: string | null;
  categoria?: string | null;
};

function testo(value?: string | null) {
  return (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Confini interi: T5.10 non è T5.105, né TR-1 equivale a TR-10.
function contiene(frase: string, voce: string) {
  return !!voce && ` ${frase} `.includes(` ${voce} `);
}

const tipi = {
  trattore: /\b(?:trattor[ei]|trattric[ei]|tractor)\b/,
  rimorchio: /\b(?:rimorchio|rimorchi|pianal[ei]|carrell[oi])\b/,
  caricatore: /\b(?:caricator[ei]|pala frontale)\b/,
  falciatrice: /\bfalcia(?:condiziona)?tric[ei]\b/,
  voltafieno: /\b(?:volta ?fieno|spandi ?fieno)\b/,
  andanatore: /\b(?:andanator[ei]|ranghinator[ei])\b/,
  pressa: /\b(?:roto ?press[ae]|imballatric[ei])\b/,
  erpice: /\berpic[ei]\b/,
  coltivatore: /\bcoltivator[ei]\b/,
  seminatrice: /\bseminatric[ei]\b/,
  irroratrice: /\birroratric[ei]\b/,
  trinciatrice: /\btrinciatric[ei]\b/,
  miscelatore: /\b(?:miscelator[ei]|unifeed)\b/,
  spandiletame: /\bspandi ?letame\b/,
  impagliatrice: /\bimpagliatric[ei]\b/,
  mietitrebbia: /\bmietitrebbi[ae]\b/,
  telescopico: /\btelescopic[oi]\b/,
};

function profilo(m: Mezzo) {
  const nome = testo(m.nome),
    categoria = testo(m.categoria);
  const descrizione = `${nome} ${categoria}`;
  const motore =
    tipi.trattore.test(descrizione) ||
    tipi.mietitrebbia.test(descrizione) ||
    tipi.telescopico.test(descrizione) ||
    /\b(?:semovent[ei]|motorizzat[oaie]|autocarr[oi])\b/.test(descrizione);
  const attrezzo =
    !motore &&
    (Object.values(tipi).some(re => re.test(descrizione)) ||
      /\b(?:attrezz\w*|fienagione|trasporto|lavorazione|semina|concimazione|stalla|rull[oi]|aratr[oi]|lam[ae]|spandiconcime|trainat[oaie]|portat[oaie])\b/.test(
        descrizione
      ));
  return {
    id: m.id,
    identificatore: testo(m.id),
    codice: testo(m.codice),
    nome,
    categoria,
    modello: testo(m.modello),
    marca: testo(m.marca),
    descrizione,
    motore,
    attrezzo,
  };
}

// Le associazioni sono calcolate solo sul parco attivo dell'azienda. Non si
// modifica la nota libera e non la si trasmette al dispositivo dell'operatore.
export function indiceCompatibilita(mezzi: Mezzo[]) {
  const parco = mezzi.map(profilo);
  const seleziona = (verifica: (m: ReturnType<typeof profilo>) => boolean) =>
    parco.filter(verifica).map(m => m.id);
  function riferimenti(frase: string) {
    const codici = seleziona(
      m => frase === m.identificatore || contiene(frase, m.codice)
    );
    if (codici.length) return codici;
    const nomi = seleziona(m => m.nome === frase);
    if (nomi.length) return nomi;
    const modelli = seleziona(
      m =>
        m.modello.length >= 2 &&
        (contiene(frase, m.modello) ||
          contiene(frase, m.modello.replace(/ /g, "")))
    );
    if (modelli.length) {
      const marchi = parco.filter(m => contiene(frase, m.marca));
      return marchi.length
        ? marchi.filter(m => modelli.includes(m.id)).map(m => m.id)
        : modelli;
    }
    return seleziona(m => m.marca === frase || m.categoria === frase);
  }

  function gruppi(frase: string) {
    const specifici = Object.values(tipi).filter(re => re.test(frase));
    const attrezzature = /\battrezz(?:atur[ae]|[oi])\b/.test(frase);
    if (specifici.length || attrezzature)
      return seleziona(
        m =>
          (attrezzature && m.attrezzo) ||
          specifici.some(re => re.test(m.descrizione))
      );
    if (/\bfienagione\b/.test(frase))
      return seleziona(m =>
        /fienagione|falcia|voltafieno|andanator|rotopress/.test(m.descrizione)
      );
    if (/\bstalla\b/.test(frase))
      return seleziona(m => /\bstalla\b/.test(m.categoria));
    if (
      /\b(?:motore|motori|motorizzati|semoventi|filtr[oi] (?:olio motore|aria motore|carburante|gasolio))\b/.test(
        frase
      )
    )
      return seleziona(m => m.motore || !m.attrezzo);
    if (/\bcambio\b/.test(frase))
      return seleziona(m => !tipi.rimorchio.test(m.descrizione));
    return null;
  }

  return (parte: Ricambio): string[] | null => {
    const nota = (parte.compatibilita ?? "").trim();
    const voci = nota
      .split(":", 1)[0]
      .split(/[,;\n|/]+/)
      .map(testo)
      .filter(Boolean);
    if (
      voci.some(v =>
        /^(?:universal[ei]|tutti(?: i mezzi)?|qualsiasi mezzo|tutte le macchine)$/.test(
          v
        )
      )
    )
      return null;
    const trovati = new Set<string>();
    let vincolo = false;
    for (const voce of voci) {
      // Il riferimento a un modello prevale sul suo reparto e sulla marca.
      // Le note tecniche dopo il riferimento non estendono la compatibilità.
      if (
        /^(?:verificare|controllare|previa|dato demo|non |variante |riferimento |compatibilita indicativa)/.test(
          voce
        )
      )
        continue;
      const diretti = riferimenti(voce);
      const ids = diretti.length
        ? diretti
        : /\d/.test(voce)
          ? []
          : gruppi(voce);
      if (ids === null) continue;
      vincolo = true;
      const marchi = seleziona(m => contiene(voce, m.marca));
      for (const id of ids) {
        if (!marchi.length || marchi.includes(id)) trovati.add(id);
      }
    }
    if (vincolo) return Array.from(trovati);
    // Un riferimento non riconosciuto non è sinonimo di universale.
    if (
      voci.length &&
      !/^(?:da verificare|generico|comune|nessuna restrizione|verificare\b|controllare\b)/.test(
        voci[0]
      )
    )
      return [];
    const impiego = testo(
      [parte.nome, parte.famiglia, parte.sottocategoria].join(" ")
    );
    const daModello = riferimenti(impiego);
    if (daModello.length) return daModello;
    const reparto = testo(parte.reparto || parte.categoria);
    const perImpiego = gruppi(impiego);
    const perCategoria = seleziona(m => !!reparto && m.categoria === reparto);
    const perReparto = perCategoria.length ? perCategoria : gruppi(reparto);
    if (perImpiego === null) return perReparto;
    return perReparto === null
      ? perImpiego
      : perImpiego.filter(id => perReparto.includes(id));
  };
}
