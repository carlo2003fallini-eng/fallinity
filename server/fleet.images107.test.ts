import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  MEZZO_IMAGES,
  iconaMezzo,
  immagineMezzo,
} from "../client/src/pages/officina/mezzoImages";
import { MezzoPhotoImage } from "../client/src/pages/officina/MezzoPhoto";
import { costruisciCatalogoOperatore } from "./domains/fleet/operator";

const casi = [
  ["Trattore aziendale 105 CV con caricatore", "Trattore", "trattorePala"],
  ["Voltafieno sei rotori", "Fienagione", "voltafieno"],
  ["Andanatore monorotore", "Fienagione", "andanatore"],
  ["Pianale trasporto rotoballe", "Trasporto", "pianale"],
  ["Erpice a dischi compatto 3 m", "Minima lavorazione", "dischi"],
  ["Coltivatore ad ancore 3 m", "Minima lavorazione", "coltivatore"],
  ["Rullo Cambridge 4,5 m", "Semina", "rullo"],
  ["Irroratrice portata 1.000 L", "Difesa colture", "irroratrice"],
  ["Trinciatrice residui e bordi", "Gestione residui", "trinciatrice"],
  ["Carro miscelatore verticale 14 m³", "Gestione stalla", "miscelatore"],
  ["Spandiletame per lettiera bovina", "Gestione stalla", "spandiletame"],
  ["Impagliatrice per lettiera asciutta", "Gestione stalla", "impagliatrice"],
  ["Lama raschiatrice corsie e piazzale", "Gestione stalla", "lama"],
] as const;

describe("Menù operatore: nuove miniature tecniche", () => {
  it.each(casi)(
    "%s: immagine specifica anche in una famiglia mista",
    (nome, categoria, key) => {
      const mezzo = { id: "m", nome, categoria };
      const [group] = costruisciCatalogoOperatore([mezzo], [], []).categorie;
      const item = { ...group.mezzi[0], categoria: group.nome };
      expect(immagineMezzo(item)).toBe(MEZZO_IMAGES[key]);
      expect(immagineMezzo(mezzo)).toBe(immagineMezzo(item));
      expect(iconaMezzo(item)).toBe(
        key === "trattorePala"
          ? undefined
          : key === "pianale"
            ? "rimorchio"
            : "attrezzatura"
      );
      const personal = { ...item, foto: "/api/foto/personale" };
      const render = renderToStaticMarkup(
        createElement(MezzoPhotoImage, { mezzo: personal })
      );
      expect(render).toContain('src="/api/foto/personale"');
      expect(render).not.toContain(MEZZO_IMAGES[key]);
    }
  );
  it.each([
    ["Minima lavorazione", "dischi"],
    ["Gestione stalla", "miscelatore"],
    ["Gestione residui", "trinciatrice"],
    ["Difesa colture", "irroratrice"],
    ["Spandi-fieno", "voltafieno"],
    ["Ranghinatore", "andanatore"],
    ["Carro unifeed", "miscelatore"],
    ["Spandi letame", "spandiletame"],
    ["Rimorchio porta balle", "pianale"],
    ["Erpici a dischi", "dischi"],
    ["Erpice a dischi con rullo", "dischi"],
    ["Seminatrice con rullo", "seminatrice"],
    ["Trattore con pala", "trattorePala"],
    ["Trinciatrice semovente", "trincia"],
    ["Trincia semovente", "trincia"],
    ["Caricatore frontale", "caricatore"],
    ["Trattore con rimorchio", "medio"],
  ] as const)(
    "riconosce la categoria %s indipendentemente da maiuscole e spazi",
    (categoria, key) => {
      expect(
        immagineMezzo({
          nome: "A-123",
          categoria: ` ${categoria.toUpperCase()} `,
        })
      ).toBe(MEZZO_IMAGES[key]);
    }
  );
  it("non presenta un erpice rotante come un erpice a dischi", () => {
    const mezzo = { nome: "Erpice rotante", categoria: "Minima lavorazione" };
    expect(immagineMezzo(mezzo)).toBeUndefined();
    expect(iconaMezzo(mezzo)).toBe("attrezzatura");
  });
  it("mostra venti immagini distinte nel parco mezzi di riferimento", () => {
    const parco = [
      ...casi,
      ["Trattore principale 150 CV", "Trattore", "grande"],
      ["Caricatore frontale e accessori stalla", "Caricatore frontale", "caricatore"],
      ["Falciacondizionatrice 2,8 m", "Fienagione", "falciatrice"],
      ["Rotopressa per fieno asciutto", "Fienagione", "pressa"],
      ["Rimorchio ribaltabile per granella", "Trasporto", "rimorchio"],
      ["Seminatrice meccanica erbai 3 m", "Semina", "seminatrice"],
      ["Spandiconcime centrifugo", "Concimazione", "spandiconcime"],
    ] as const;
    const immagini = parco.map(([nome, categoria]) => immagineMezzo({ nome, categoria }));
    expect(immagini).toEqual(parco.map(([, , key]) => MEZZO_IMAGES[key]));
    expect(new Set(immagini).size).toBe(20);
  });
  it("preferisce il modello specifico alla famiglia generica", () => {
    expect(
      immagineMezzo({
        nome: "X75",
        categoria: "Semina",
        modello: "Rullo Cambridge",
      })
    ).toBe(MEZZO_IMAGES.rullo);
  });
});
