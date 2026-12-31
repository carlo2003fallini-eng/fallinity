import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { and, eq } from "drizzle-orm";
import { getDb } from "./db";
import {
  interventi,
  interventoRicambi,
  movimentiMagazzino,
  prelieviOfficina,
  prodotti,
} from "../drizzle/schema";
import { fleetService } from "./domains/fleet/service";
import { operatorService } from "./domains/fleet/operator";
import { sharedPartsService } from "./domains/fleet/sharedParts";
import type { ActorContext } from "./domains/_core";

const RUN_ID = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
const COMPANY_ID = `test-dep108-${RUN_ID}`;
const IDEMPOTENCY_KEY = `dep108-prelievo-${RUN_ID}`;
const actor: ActorContext = {
  companyId: COMPANY_ID,
  userId: 1,
  userUuid: `operatore-dep108-${RUN_ID}`,
};

// Le letture sono tutte isolate sull'azienda sintetica e ordinate per snapshot stabili.
async function snapshot() {
  const db = await getDb();
  if (!db) throw new Error("Database non disponibile");

  const [stock, movements, withdrawals, work, workParts] = await Promise.all([
    db.select().from(prodotti).where(eq(prodotti.companyId, COMPANY_ID)).orderBy(prodotti.id),
    db.select().from(movimentiMagazzino).where(eq(movimentiMagazzino.companyId, COMPANY_ID)).orderBy(movimentiMagazzino.id),
    db.select().from(prelieviOfficina).where(eq(prelieviOfficina.companyId, COMPANY_ID)).orderBy(prelieviOfficina.id),
    db.select().from(interventi).where(eq(interventi.companyId, COMPANY_ID)).orderBy(interventi.id),
    db.select().from(interventoRicambi).where(eq(interventoRicambi.companyId, COMPANY_ID)).orderBy(interventoRicambi.id),
  ]);

  return { stock, movements, withdrawals, work, workParts };
}

describe.sequential("Reparti 108 — compatibilità ricambi nel Menù operatore", () => {
  let prodottoId = "";
  let universaleId = "";
  let mezzoDestinatoId = "";
  let mezzoSbagliatoId = "";

  beforeAll(async () => {
    await fleetService.createMacchina(actor, {
      nome: `Voltafieno destinato ${RUN_ID}`,
      categoria: "Voltafieno",
      marca: "Kuhn",
      modello: "GF 6502",
      stato: "operativo",
    });
    await fleetService.createMacchina(actor, {
      nome: `Voltafieno altro modello ${RUN_ID}`,
      categoria: "Voltafieno",
      marca: "Kuhn",
      modello: "GF 8702",
      stato: "operativo",
    });
    const mezzi = await fleetService.listMacchine(COMPANY_ID);
    mezzoDestinatoId = mezzi.find((mezzo) => mezzo.nome === `Voltafieno destinato ${RUN_ID}`)?.id ?? "";
    mezzoSbagliatoId = mezzi.find((mezzo) => mezzo.nome === `Voltafieno altro modello ${RUN_ID}`)?.id ?? "";
    expect(mezzoDestinatoId).toBeTruthy();
    expect(mezzoSbagliatoId).toBeTruthy();
    expect(mezzoDestinatoId).not.toBe(mezzoSbagliatoId);

    const prodotto = await sharedPartsService.create(actor, {
      nome: `Dente Kuhn GF 6502 ${RUN_ID}`,
      codice: `DEP108-KUHN-${RUN_ID}`,
      categoria: "Altro",
      reparto: "Meccanica",
      famiglia: "Denti",
      compatibilita: "Kuhn GF 6502",
      quantitaDisponibile: 5,
      sogliaMinima: 1,
      costoMedio: 12,
    });
    expect(prodotto.success).toBe(true);
    prodottoId = prodotto.id;

    const universale = await sharedPartsService.create(actor, {
      nome: `Ricambio universale ${RUN_ID}`,
      codice: `DEP108-UNIV-${RUN_ID}`,
      categoria: "Altro",
      reparto: "Meccanica",
      famiglia: "Bulloneria",
      quantitaDisponibile: 4,
      sogliaMinima: 1,
      costoMedio: 1,
    });
    expect(universale.success).toBe(true);
    universaleId = universale.id;
  });

  it("espone solo l'id del modello compatibile e null per i ricambi universali", async () => {
    const catalogo = await operatorService.catalogo(COMPANY_ID);
    const categoria = catalogo.categorie.find((item) => item.nome === "Voltafieno");
    expect(categoria?.mezzi).toHaveLength(2);
    expect(categoria?.mezzi).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: mezzoDestinatoId, marca: "Kuhn", modello: "GF 6502" }),
      expect.objectContaining({ id: mezzoSbagliatoId, marca: "Kuhn", modello: "GF 8702" }),
    ]));
    expect(catalogo.articoli.find((articolo) => articolo.id === prodottoId)).toMatchObject({
      id: prodottoId,
      quantitaDisponibile: 5,
      mezziCompatibili: [mezzoDestinatoId],
    });
    expect(catalogo.articoli.find((articolo) => articolo.id === universaleId)).toMatchObject({
      id: universaleId,
      quantitaDisponibile: 4,
      mezziCompatibili: null,
    });
  });

  it("rifiuta il modello sbagliato senza effetti e consente il prelievo sul mezzo destinato con retry idempotente", async () => {
    const before = await snapshot();
    expect(Number(before.stock.find((prodotto) => prodotto.id === prodottoId)?.quantita)).toBe(5);
    expect(before.movements).toHaveLength(2);
    // sharedPartsService.create registra già il carico iniziale: non è un prelievo.
    expect(before.movements.every((movimento) => movimento.tipo === "carico" && movimento.causale === "giacenza_iniziale")).toBe(true);
    expect(before.withdrawals).toHaveLength(0);
    expect(before.work).toHaveLength(0);
    expect(before.workParts).toHaveLength(0);

    const righe = [{ ricambioId: prodottoId, quantita: 2 }];
    await expect(operatorService.confermaPrelievo(actor, {
      idempotencyKey: IDEMPOTENCY_KEY,
      macchinaId: mezzoSbagliatoId,
      nuovoIntervento: {
        descrizione: `Intervento incompatibile da annullare ${RUN_ID}`,
        tipo: "riparazione",
      },
      righe,
    })).rejects.toThrow(/mezzo/i);

    const afterRejection = await snapshot();
    expect(afterRejection.movements).toEqual(before.movements);
    expect(afterRejection.stock).toEqual(before.stock);
    expect(afterRejection.withdrawals).toHaveLength(0);
    expect(afterRejection.work).toHaveLength(0);
    expect(afterRejection.workParts).toHaveLength(0);

    // Il rifiuto non deve consumare la chiave: la riutilizziamo sul mezzo corretto.
    const input = {
      idempotencyKey: IDEMPOTENCY_KEY,
      macchinaId: mezzoDestinatoId,
      nuovoIntervento: {
        descrizione: `Sostituzione dente Kuhn GF 6502 ${RUN_ID}`,
        tipo: "manutenzione" as const,
      },
      righe,
    };
    const result = await operatorService.confermaPrelievo(actor, input);
    expect(result).toMatchObject({ success: true, duplicate: false, costoTotale: 24 });
    expect(result.prelievoId).toBeTruthy();

    const afterSuccess = await snapshot();
    expect(Number(afterSuccess.stock.find((prodotto) => prodotto.id === prodottoId)?.quantita)).toBe(3);
    expect(afterSuccess.stock.find((prodotto) => prodotto.id === universaleId))
      .toEqual(before.stock.find((prodotto) => prodotto.id === universaleId));
    expect(afterSuccess.movements).toHaveLength(before.movements.length + 1);
    expect(afterSuccess.movements).toEqual(expect.arrayContaining(before.movements));
    const scarichi = afterSuccess.movements.filter((movimento) => movimento.tipo === "scarico");
    expect(scarichi).toHaveLength(1);
    expect(scarichi[0]).toMatchObject({
      prodottoId,
      causale: "officina",
      operatore: actor.userUuid,
      note: IDEMPOTENCY_KEY,
    });
    expect(Number(scarichi[0]?.quantita)).toBe(2);
    expect(afterSuccess.withdrawals).toHaveLength(1);
    expect(afterSuccess.withdrawals[0]).toMatchObject({
      id: result.prelievoId,
      idempotencyKey: IDEMPOTENCY_KEY,
      macchinaId: mezzoDestinatoId,
      operatore: actor.userUuid,
    });
    expect(Number(afterSuccess.withdrawals[0]?.costoTotale)).toBe(24);
    expect(afterSuccess.work).toHaveLength(1);
    const interventoId = afterSuccess.work[0]!.id;
    expect(result).toMatchObject({ interventoId });
    expect(afterSuccess.withdrawals[0]?.interventoId).toBe(interventoId);
    expect(afterSuccess.work[0]).toMatchObject({
      macchinaId: mezzoDestinatoId,
      descrizione: input.nuovoIntervento.descrizione,
      tipo: "manutenzione",
    });
    expect(Number(afterSuccess.work[0]?.costoRicambi)).toBe(24);
    expect(afterSuccess.workParts).toHaveLength(1);
    expect(afterSuccess.workParts[0]).toMatchObject({ interventoId, prodottoId });
    expect(Number(afterSuccess.workParts[0]?.quantitaUtilizzata)).toBe(2);
    expect((await operatorService.catalogo(COMPANY_ID)).articoli.find((articolo) => articolo.id === prodottoId))
      .toMatchObject({ quantitaDisponibile: 3, mezziCompatibili: [mezzoDestinatoId] });

    const retry = await operatorService.confermaPrelievo(actor, input);
    expect(retry).toMatchObject({
      success: true,
      duplicate: true,
      prelievoId: result.prelievoId,
      costoTotale: 24,
    });
    expect(await snapshot()).toEqual(afterSuccess);

    const db = await getDb();
    expect(db).toBeTruthy();
    const interventiSbagliati = await db!.select().from(interventi).where(and(
      eq(interventi.companyId, COMPANY_ID),
      eq(interventi.macchinaId, mezzoSbagliatoId),
    ));
    expect(interventiSbagliati).toHaveLength(0);
  });
});
