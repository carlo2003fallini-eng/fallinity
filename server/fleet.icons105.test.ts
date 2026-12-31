import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { iconaMezzo, MEZZO_IMAGES, type MezzoVisivo } from "../client/src/pages/officina/mezzoImages";
import { NomeMezzo } from "../client/src/pages/officina/MezzoIcon";
import { MezzoPhotoImage } from "../client/src/pages/officina/MezzoPhoto";
import { costruisciCatalogoOperatore } from "./domains/fleet/operator";

const render = (mezzo: MezzoVisivo) => renderToStaticMarkup(createElement("div", null,
  createElement(MezzoPhotoImage, { mezzo }), createElement(NomeMezzo, { mezzo })));

describe("Rimorchi e attrezzi nel parco mezzi e nel Menù operatore", () => {
  it.each([
    ["Zaccaria 150", " RIMORCHI ", "rimorchio"],
    ["Rimorchio ribaltabile", "Attrezzature agricole", "rimorchio"],
    ["Semirimorchio", "Altro", "rimorchio"],
    ["Pianale trasporto rotoballe", "Trasporto", "rimorchio"],
    ["Carrello per trattore", "Trainati", "rimorchio"],
    ["R 140", "Trasporto", "rimorchio"],
    ["Erpice a dischi", "Lavorazioni", "attrezzatura"],
    ["A-15", "Attrezzature agricole", "attrezzatura"],
    ["Attrezzo per trattore", "Altro", "attrezzatura"],
    ["Rullo Cambridge", "Altro", "attrezzatura"],
    ["Falciatrice rimorchiata", "Fienagione", "attrezzatura"],
    ["Carro miscelatore", "Gestione stalla", "attrezzatura"],
    ["Aratro", "Attrezzi", "attrezzatura"],
    ["Seminatrice di precisione", "Semina", "attrezzatura"],
  ] as const)("%s → %s: simbolo unico sulla scheda e nel catalogo", (nome, categoria, tipo) => {
    const mezzo = { id: "m", nome, categoria };
    const [gruppo] = costruisciCatalogoOperatore([mezzo], [], []).categorie;
    const card = render(mezzo);
    expect(iconaMezzo(mezzo)).toBe(tipo);
    expect(card.match(/data-icona-mezzo=/g)).toHaveLength(1);
    expect(card).toContain(`data-icona-mezzo="${tipo}"`);
    expect(card).toContain(tipo === "rimorchio" ? 'aria-label="Rimorchio"' : 'aria-label="Attrezzatura agricola"');
    expect(render({ ...gruppo.mezzi[0], categoria: gruppo.nome })).toBe(card);
  });
  it.each(["Trattore con rimorchio", "Trattore piccolo", "Carrello elevatore", "Mietitrebbia", "Compressore", "Sollevatore telescopico", "Irroratrice semovente"])("non aggiunge simboli a %s", nome => {
    expect(render({ nome })).not.toContain("data-icona-mezzo");
  });
  it("conserva foto e simbolo, ripristina l’illustrazione alla rimozione", () => {
    const mezzo = { nome: "Rimorchio", foto: "/api/foto-personale.jpg" };
    expect(render(mezzo)).toContain(mezzo.foto);
    expect(render(mezzo)).toContain('data-icona-mezzo="rimorchio"');
    expect(render(mezzo)).not.toContain(MEZZO_IMAGES.rimorchio);
    expect(render({ ...mezzo, foto: null })).toContain(MEZZO_IMAGES.rimorchio);
  });
  it("l’attrezzatura senza illustrazione usa il proprio simbolo, non il trattore", () => {
    const card = render({ nome: "A-1", categoria: "Attrezzi" });
    expect(card).not.toContain("<img");
    expect(card).not.toContain("lucide-tractor");
    expect(card).toContain('data-icona-mezzo="attrezzatura"');
  });
});
