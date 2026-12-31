import { describe, expect, it } from "vitest";
import { piuUsate, puoAprire, type Visita } from "../shared/aziendaRapidi";

const admin = { isCompanyAdmin: true, modules: [] };
const limited = (...modules: string[]) => ({ isCompanyAdmin: false, modules });
const visit = (path: string, count = 1, last = 1): Visita => ({
  path,
  count,
  last,
});
const list = (rows: Visita[]) => piuUsate(admin, rows).map(x => x.path);

describe("Accessi rapidi personali di Azienda", () => {
  it("senza storico parte da cinque sezioni vere, mai dal pulsante fisso", () => {
    expect(list([])).toEqual([
      "/stalla/dati-latte",
      "/stalla/gruppi",
      "/alimentazione/razioni",
      "/officina/mezzi",
      "/officina/interventi",
    ]);
  });
  it("limita a cinque, conta prima la frequenza e poi la visita più recente", () => {
    expect(
      list([
        visit("/officina/operatore", 9, 1),
        visit("/officina/mezzi", 6, 11),
        visit("/stalla/animali", 6, 12),
        visit("/stalla/vitelli", 8, 5),
        visit("/officina/ricambi", 7, 50),
        visit("/stalla/gruppi", 1, 99),
      ])
    ).toEqual([
      "/officina/operatore",
      "/stalla/vitelli",
      "/officina/ricambi",
      "/stalla/animali",
      "/officina/mezzi",
    ]);
  });
  it("a parità completa conserva un ordine stabile, senza duplicare i suggerimenti", () => {
    const rows = [visit("/officina/interventi"), visit("/officina/mezzi")];
    expect(list(rows)).toEqual(list(rows.reverse()));
    expect(list(rows).slice(0, 2)).toEqual([
      "/officina/mezzi",
      "/officina/interventi",
    ]);
    expect(new Set(list(rows)).size).toBe(5);
  });
  it("le voci non più permesse non riappaiono neppure se più visitate", () => {
    const items = piuUsate(limited("azienda.stalla.alimentazione"), [
      visit("/stalla/gruppi", 30),
      visit("/officina/mezzi", 40),
      visit("/alimentazione/distribuzione", 1),
    ]);
    expect(items).toHaveLength(5);
    expect(items[0].path).toBe("/alimentazione/distribuzione");
    expect(items.every(x => x.path.startsWith("/alimentazione/"))).toBe(true);
  });
  it("con pochi accessi mostra solo i tasti disponibili", () => {
    expect(piuUsate(limited("azienda.officina"))).toHaveLength(4);
    expect(piuUsate(limited("azienda.stalla.gruppi")).map(x => x.path)).toEqual(
      ["/stalla/gruppi", "/stalla/animali"]
    );
    expect(piuUsate(limited("finanza.movimenti"))).toHaveLength(0);
    expect(puoAprire("/stalla/sanita", limited("azienda.stalla"))).toBe(true);
    expect(
      puoAprire(
        "/stalla/riproduzione",
        limited("azienda.stalla.sincronizzazioni")
      )
    ).toBe(true);
    expect(
      puoAprire("/stalla/riproduzione", limited("azienda.stalla.vitelli"))
    ).toBe(false);
  });
  it.each([
    "/alimentazione",
    "/stalla/alimentazione",
    "/stalla",
    "/stalla/gruppi/abc",
    "/stalla/gruppi-demo",
    "/magazzino/importa-da-fattura",
    "/officina/mezzi?id=1",
    "/account",
    "/super-admin",
    "https://example.org",
  ])("non conta %s neanche per gli amministratori", path => {
    expect(puoAprire(path, admin)).toBe(false);
    expect(list([visit(path, 100)])).toEqual(list([]));
  });
});
