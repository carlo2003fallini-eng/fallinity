import { describe, expect, it } from "vitest";
import { costruisciCatalogoOperatore } from "./domains/fleet/operator";
import { catalogoPerMezzo } from "../shared/officinaCatalogo";
import { findArticleByScanCode } from "../client/src/pages/officina/scanner";

const mezzi = [
  {
    id: "jd",
    codice: "TR-1",
    nome: "Trattore principale",
    categoria: "Trattore",
    marca: "John Deere",
    modello: "6150M",
  },
  {
    id: "nh",
    codice: "TR-10",
    nome: "Trattore con caricatore",
    categoria: "Trattore",
    marca: "New Holland",
    modello: "T5.105",
  },
  {
    id: "vf",
    nome: "Voltafieno sei rotori",
    categoria: "Fienagione",
    marca: "Kuhn",
    modello: "GF 6502",
  },
  {
    id: "fc",
    nome: "Falciacondizionatrice",
    categoria: "Fienagione",
    marca: "Kuhn",
    modello: "FC 283 G II",
  },
  { id: "rim", nome: "Rimorchio ribaltabile", categoria: "Trasporto" },
  {
    id: "cm",
    nome: "Carro miscelatore",
    categoria: "Gestione stalla",
    marca: "Faresin",
    modello: "PF 1.14",
  },
];
function ricambio(
  id: string,
  compatibilita?: string,
  reparto = "Officina",
  famiglia = "Parti",
  sottocategoria?: string
) {
  return {
    id,
    codice: `P-${id}`,
    nome: `Articolo ${id}`,
    quantita: 2,
    compatibilita,
    reparto,
    famiglia,
    sottocategoria,
  };
}
const demo = costruisciCatalogoOperatore(
  mezzi,
  [
    ricambio(
      "olioJD",
      "John Deere 6150M: da verificare",
      "Trattori",
      "Filtri",
      "Olio"
    ),
    ricambio(
      "ariaJD",
      "John Deere 6150M; compatibilità indicativa",
      "Trattori",
      "Filtri",
      "Aria"
    ),
    ricambio("olioNH", "New Holland T5.105", "Trattori", "Filtri", "Olio"),
    ricambio(
      "gasolioNH",
      "New Holland T5.105; variante motore da verificare",
      "Trattori",
      "Carburante"
    ),
    ricambio("motore", undefined, "Motore"),
    ricambio(
      "denti",
      "Kuhn GF 6502: verificare lato e attacco",
      "Fienagione",
      "Altro",
      "Denti e molle"
    ),
    ricambio("lame", "Kuhn FC 283 G II", "Fienagione", "Altro", "Taglio"),
    ricambio("coltello", "Faresin PF 1.14: verificare il montaggio", "Stalla"),
    { ...ricambio("vuoto", "Tutti", "Freni"), quantita: 0 },
    ricambio(
      "grasso",
      "Punti di ingrassaggio di caricatore e attrezzature, previa verifica"
    ),
  ],
  []
);
const catalogo = (id: string | null) => catalogoPerMezzo(demo.articoli, id);

describe("Scelta del reparto per singolo mezzo", () => {
  it("non mostra l'intero magazzino prima della scelta o senza risultati", () => {
    expect(catalogo(null)).toEqual({ reparti: [], articoli: [] });
    expect(
      catalogoPerMezzo(
        demo.articoli.filter(a => a.reparto === "Trattori"),
        "rim"
      ).reparti
    ).toEqual([]);
    expect(demo.articoli[0]).not.toHaveProperty("compatibilita");
  });
  it.each([
    ["jd", ["olioJD", "ariaJD", "motore"]],
    ["nh", ["olioNH", "gasolioNH", "motore", "grasso"]],
    ["vf", ["denti", "grasso"]],
    ["fc", ["lame", "grasso"]],
    ["rim", ["grasso"]],
    ["cm", ["coltello", "grasso"]],
  ] as const)("filtra i ricambi davvero disponibili per %s", (id, attesi) => {
    const { articoli, reparti } = catalogo(id);
    expect(articoli.map(a => a.id)).toEqual(attesi);
    expect(new Set(reparti.map(r => r.nome))).toEqual(
      new Set(articoli.map(a => a.reparto))
    );
    expect(reparti.every(r => r.famiglie.length > 0)).toBe(true);
  });
  it("ricostruisce i livelli inferiori senza lasciare voci di un altro mezzo", () => {
    expect(
      catalogo("jd").reparti.find(r => r.nome === "Trattori")?.famiglie
    ).toEqual([{ nome: "Filtri", sottocategorie: ["Aria", "Olio"] }]);
    expect(
      catalogo("nh").reparti.find(r => r.nome === "Trattori")?.famiglie
    ).toEqual([
      { nome: "Carburante", sottocategorie: [] },
      { nome: "Filtri", sottocategorie: ["Olio"] },
    ]);
    expect(
      catalogo("vf").reparti.find(r => r.nome === "Fienagione")?.famiglie
    ).toEqual([{ nome: "Altro", sottocategorie: ["Denti e molle"] }]);
    expect(
      findArticleByScanCode(catalogo("vf").articoli, "P-lame")
    ).toBeUndefined();
    expect(findArticleByScanCode(catalogo("fc").articoli, "P-lame")?.id).toBe(
      "lame"
    );
  });
  it.each([
    ["TR-1", ["jd"]],
    ["tr 10", ["nh"]],
    ["Trattore principale", ["jd"]],
    ["T5.10", []],
    ["T5-105", ["nh"]],
    ["TR-1, T5.105", ["jd", "nh"]],
    ["Kuhn", ["vf", "fc"]],
    ["Kuhn GF 8702", []],
    ["Fienagione", ["vf", "fc"]],
    ["Trattori", ["jd", "nh"]],
    ["Rimorchi", ["rim"]],
    ["Trattori John Deere", ["jd"]],
    ["Universale", null],
    ["Tutti i mezzi", null],
    ["", null],
  ] as const)("interpreta il campo Compatibilità: %s", (voce, ids) => {
    const out = costruisciCatalogoOperatore(mezzi, [ricambio("x", voce)], []);
    expect(out.articoli[0].mezziCompatibili).toEqual(ids);
  });
  it("usa il reparto o il tipo di articolo in assenza di indicazioni più specifiche", () => {
    const out = costruisciCatalogoOperatore(
      mezzi,
      [
        ricambio("x", undefined, "Trattori"),
        { ...ricambio("y", undefined, "Fienagione"), nome: "Denti voltafieno" },
        ricambio("z", "TR-1", "Fienagione"),
        ricambio("a", undefined, "Meccanica"),
      ],
      []
    );
    expect(out.articoli.map(a => a.mezziCompatibili)).toEqual([
      ["jd", "nh"],
      ["vf"],
      ["jd"],
      null,
    ]);
  });
});
