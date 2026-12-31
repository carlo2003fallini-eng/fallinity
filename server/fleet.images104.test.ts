import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEZZO_IMAGES, immagineMezzo, type MezzoVisivo } from "../client/src/pages/officina/mezzoImages";
import { MezzoPhotoImage } from "../client/src/pages/officina/MezzoPhoto";
import { costruisciCatalogoOperatore } from "./domains/fleet/operator";

const casi = [
  ["Trattori grandi", "grande"], ["Aratro", "aratro"], ["Tecnologia fertilizzante", "botte"],
  ["Trattori piccoli", "piccolo"], ["Raccoglitori", "mietitrebbia"], ["Falciatrici", "falciatrice"],
  ["Pinze telescopiche", "telescopico"], ["Seminatrici", "seminatrice"], ["Spandiconcime", "spandiconcime"],
  ["Trattori medi", "medio"], ["Mietitrebbie per foraggio", "trincia"], ["Caricatori frontali", "caricatore"],
  ["Carrelli", "rimorchio"], ["Piantatrici", "piantatrice"], ["Tecnologia per balle", "pressa"],
] as const;

function render(mezzo: MezzoVisivo) {
  return renderToStaticMarkup(createElement(MezzoPhotoImage, { mezzo, onOpen: () => {} }));
}

describe("Illustrazioni mezzi Officina", () => {
  it.each(casi)("riconosce %s nel nome e nella categoria", (nome, key) => {
    expect(immagineMezzo({ nome })).toBe(MEZZO_IMAGES[key]);
    expect(immagineMezzo({ nome: "A-001", categoria: ` ${nome.toUpperCase()} ` })).toBe(MEZZO_IMAGES[key]);
  });
  it.each([
    ["Trattore principale 150 CV", "Trattore", "grande"],
    ["Trattore aziendale 105 CV", "Trattore", "piccolo"],
    ["Trattore aziendale 105 CV con caricatore", "Trattore", "trattorePala"],
    ["Serie 900", "Trattore", "medio"],
    ["Rimorchio ribaltabile per granella", "Trasporto", "rimorchio"],
    ["Pianale trasporto rotoballe", "Trasporto", "pianale"],
    ["Aratro per trattore", "Attrezzatura", "aratro"],
    ["Rotopressa", "Fienagione", "pressa"],
    ["Seminatrice di precisione", "Semina", "piantatrice"],
    ["Spandiconcime centrifugo", "Concimazione", "spandiconcime"],
    ["Mietitrebbia", "Raccolta", "mietitrebbia"],
    ["Falciacondizionatrice", "Fienagione", "falciatrice"],
    ["Botte spandiliquame", "Concimazione", "botte"],
  ] as const)("stesso risultato per %s e la proiezione del catalogo operatore", (nome, categoria, tipo) => {
    const mezzo = { nome, categoria, id: "m1", foto: null };
    const [group] = costruisciCatalogoOperatore([mezzo], [], []).categorie;
    const operatore = { ...group.mezzi[0], categoria: group.nome };
    expect(render(mezzo)).toContain(MEZZO_IMAGES[tipo]);
    expect(render(operatore)).toEqual(render(mezzo));
  });
  it("non sostituisce la foto personale e dopo la rimozione non abilita lo zoom dell'illustrazione", () => {
    const mezzo = { nome: "Rotopressa", foto: "/api/mezzi/privata.jpg" };
    expect(render(mezzo)).toContain('src="/api/mezzi/privata.jpg"');
    expect(render(mezzo)).toContain("Ingrandisci");
    expect(render(mezzo)).not.toContain(MEZZO_IMAGES.pressa);
    const rimossa = render({ ...mezzo, foto: "" });
    expect(rimossa).toContain(MEZZO_IMAGES.pressa);
    expect(rimossa).not.toContain("Ingrandisci");
  });
  it("non forza un’immagine sbagliata sulle categorie sconosciute", () => {
    expect(render({ nome: "Compressore", categoria: null })).not.toContain("<img");
  });
  it("ammette solo i 15 originali e i 13 nuovi percorsi, non la cartella, gli upload o i dati privati", () => {
    const urls = Object.values(MEZZO_IMAGES);
    expect(new Set(urls).size).toBe(28);
    expect(urls.filter(url => url.includes('off104-'))).toHaveLength(15);
    const sw = readFileSync("client/public/sw.js", "utf8");
    const sensitive = runInNewContext(`${sw}\nisSensitiveRequest`, {
      URL, self: { location: { href: "https://example.test/sw.js" }, addEventListener() {} },
    });
    for (const pathname of urls) expect(sensitive({ pathname })).toBe(false);
    for (const pathname of ["/manus-storage/public/off104-altra.webp", "/manus-storage/private/foto.jpg", "/manus-storage/officina/foto.jpg", "/api/mezzi"]) {
      expect(sensitive({ pathname })).toBe(true);
    }
  });
});
