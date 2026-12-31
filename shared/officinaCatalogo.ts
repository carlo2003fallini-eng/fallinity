type Voce = {
  reparto: string;
  famiglia: string;
  sottocategoria: string | null;
  quantitaDisponibile: number;
  mezziCompatibili: string[] | null;
};

const ordine = [
  "Elettronica ed elettrico",
  "Idraulica",
  "Meccanica",
  "Motore",
  "Trasmissione e cambio",
];
const alfabetico = (a: string, b: string) => a.localeCompare(b, "it");

// null indica un articolo comune; una lista vuota non indica mai «tutti».
export function pertinente(
  articolo: Pick<Voce, "mezziCompatibili">,
  mezzoId: string
) {
  return (
    articolo.mezziCompatibili === null ||
    articolo.mezziCompatibili?.includes(mezzoId) === true
  );
}

export function repartiDaArticoli(articoli: readonly Voce[]) {
  const indice = new Map<string, Map<string, Set<string>>>();
  for (const voce of articoli) {
    if (!(voce.quantitaDisponibile > 0)) continue;
    const famiglie = indice.get(voce.reparto) ?? new Map<string, Set<string>>();
    const sotto = famiglie.get(voce.famiglia) ?? new Set<string>();
    if (voce.sottocategoria) sotto.add(voce.sottocategoria);
    famiglie.set(voce.famiglia, sotto);
    indice.set(voce.reparto, famiglie);
  }
  return Array.from(new Set([...ordine, ...Array.from(indice.keys())]))
    .filter(nome => indice.has(nome))
    .map(nome => ({
      nome,
      famiglie: Array.from(indice.get(nome)!, ([nome, sotto]) => ({
        nome,
        sottocategorie: Array.from(sotto).sort(alfabetico),
      })).sort((a, b) => alfabetico(a.nome, b.nome)),
    }));
}

export function catalogoPerMezzo<T extends Voce>(
  disponibili: readonly T[],
  mezzoId: string | null
) {
  const articoli = mezzoId
    ? disponibili.filter(
        p => p.quantitaDisponibile > 0 && pertinente(p, mezzoId)
      )
    : [];
  return { articoli, reparti: repartiDaArticoli(articoli) };
}
