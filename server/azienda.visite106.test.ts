import { randomUUID } from "node:crypto";
import { readFileSync, mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { and, eq, inArray, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/mysql2/migrator";
import type { Pool } from "mysql2";
import { getDb } from "./db";
import { companies, users, companyMemberships, userModulePermissions, visiteRapideAzienda, type User } from "../drizzle/schema";
import { withCreate, type ActorContext } from "./domains/_core";
import type { TrpcContext } from "./_core/context";
import { aziendaRouter } from "./domains/core/router";
import { coreService } from "./domains/core/service";
import { coreRepository } from "./domains/core/repository";
import { visiteRapideScopeInput, registraVisitaInput } from "./domains/core/validators";

/**
 * F106: eseguire SOLO con:
 * manus-webdev-test run --empty-db --no-redis --db fallinity_f106_test -- \
 *   pnpm exec vitest run server/azienda.visite106.test.ts
 *
 * Nessun fallback al DB operativo e nessuna opzione che autorizzi il DB condiviso.
 * La guardia verifica env, DSN loopback e metadati prima di aprire qualsiasi pool.
 * Dal DB vuoto si applica soltanto il delta 0008 reale tramite migrator Drizzle e
 * journal; le quattro tabelle dipendenze sono fixture minime, non migrazioni legacy.
 * Non dipende dallo schema di produzione: sicuro anche dopo il rilascio di 0008.
 * Con pnpm test fuori isolamento o con la normale copia schema la sola suite DB
 * risulta SKIPPED, senza aprire pool, eseguire DDL o scrivere; i controlli puri restano attivi.
 */
function requireEmptyIsolatedTiDB() {
  if (process.env.MANUS_WEBDEV_TEST_ACTIVE !== "1" || process.env.MANUS_TEST_DB_ACTIVE !== "1") {
    throw new Error("F106 richiede manus-webdev-test run --empty-db: nessun accesso al DB condiviso");
  }
  const metaPath = process.env.MANUS_WEBDEV_TEST_META;
  const raw = process.env.DATABASE_URL;
  if (!metaPath || !raw || raw !== process.env.DRIZZLE_DATABASE_URL) throw new Error("F106 metadati isolamento mancanti");
  const url = new URL(raw);
  const meta = JSON.parse(readFileSync(metaPath, "utf8"));
  if (url.protocol !== "mysql:" || url.hostname !== "127.0.0.1" ||
      meta.db?.mode !== "isolated_tidb" ||
      Number(url.port) !== meta.db?.port || url.pathname !== `/${meta.db?.database}` ||
      meta.db?.schema_source !== "empty") {
    throw new Error("F106 richiede TiDB effimero vuoto e DSN coincidente con i metadati");
  }
}

// Una semplice variabile RUN_* non basta ad autorizzare scritture o DDL.
const RUN_EMPTY_DB = (() => {
  try { requireEmptyIsolatedTiDB(); return true; }
  catch { return false; }
})();

const companyIds = [randomUUID(), randomUUID()];
const userUuids = [randomUUID(), randomUUID()];
const workshop = "/officina/mezzi";
const group = "/stalla/gruppi";
const access = { isCompanyAdmin: false, modules: ["azienda.officina"] };
let db: NonNullable<Awaited<ReturnType<typeof getDb>>> | undefined;
let migrationFolder: string | undefined;
let actor: ActorContext;
let user: User;
let otherUser: User;
function database() {
  if (!db) throw new Error("F106 setup non completato");
  return db;
}
function makeCaller(currentUser: User | null = user) {
  return aziendaRouter.createCaller({
    user: currentUser,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  });
}
function scope() { return { companyId: actor.companyId, userId: actor.userId }; }
async function stored(currentActor = actor) {
  return database().select().from(visiteRapideAzienda).where(and(
    eq(visiteRapideAzienda.companyId, currentActor.companyId),
    eq(visiteRapideAzienda.userUuid, currentActor.userUuid),
  ));
}
async function grant(currentUser: User, companyId: string, moduleKey: string, canView = true) {
  await database().insert(userModulePermissions).values(withCreate({
    companyId, userId: currentUser.id, userUuid: currentUser.uuid,
  }, { userId: currentUser.id, moduleKey, canView, canEdit: false })).onDuplicateKeyUpdate({ set: { canView, deletedAt: null } });
}

// Fixture minime coerenti con lo schema attuale; nessun seed e nessun dato reale.
const fixtureDDL = [
  `CREATE TABLE companies (id varchar(36) PRIMARY KEY, organizationId varchar(36), name varchar(255) NOT NULL,
    partitaIva varchar(20), codiceFiscale varchar(20), indirizzo text, citta varchar(100), provincia varchar(50), cap varchar(10),
    telefono varchar(20), email varchar(320), settore varchar(100), ettari decimal(10,2), logoUrl text, coverUrl text,
    attiva boolean NOT NULL DEFAULT true, createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, createdBy varchar(36),
    updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, updatedBy varchar(36),
    deletedAt timestamp NULL, deletedBy varchar(36), version int NOT NULL DEFAULT 1)`,
  `CREATE TABLE users (id int AUTO_INCREMENT PRIMARY KEY, uuid varchar(36) NOT NULL UNIQUE, openId varchar(64) NOT NULL UNIQUE,
    name text, email varchar(320), loginMethod varchar(64), role enum('user','admin') NOT NULL DEFAULT 'user',
    platformRole enum('platform_owner','super_admin','organization_admin','company_admin','manager','operator','consultant','viewer') NOT NULL DEFAULT 'operator',
    avatarUrl text, activeCompanyId varchar(36), createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, lastSignedIn timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE companyMemberships (id varchar(36) PRIMARY KEY, userId int NOT NULL, companyId varchar(36) NOT NULL,
    roleCode enum('platform_owner','super_admin','organization_admin','company_admin','manager','operator','consultant','viewer') NOT NULL DEFAULT 'operator',
    attiva boolean NOT NULL DEFAULT true, createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, createdBy varchar(36),
    updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, updatedBy varchar(36),
    deletedAt timestamp NULL, deletedBy varchar(36), version int NOT NULL DEFAULT 1, UNIQUE KEY membership (userId,companyId))`,
  `CREATE TABLE userModulePermissions (id varchar(36) PRIMARY KEY, companyId varchar(36) NOT NULL, userId int NOT NULL,
    moduleKey varchar(120) NOT NULL, canView boolean NOT NULL DEFAULT true, canEdit boolean NOT NULL DEFAULT false,
    createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, createdBy varchar(36),
    updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, updatedBy varchar(36),
    deletedAt timestamp NULL, deletedBy varchar(36), version int NOT NULL DEFAULT 1, UNIQUE KEY permission (companyId,userId,moduleKey))`,
];

describe("F106 — contratti puri senza connessione DB", () => {
  it("valida companyId e userId intero senza scegliere lo scope", () => {
    const input = { companyId: "cache-scope", userId: 7 };
    expect(visiteRapideScopeInput.parse(input)).toEqual(input);
    expect(() => visiteRapideScopeInput.parse({ companyId: "cache-scope" })).toThrow();
    expect(() => visiteRapideScopeInput.parse({ ...input, userId: 7.5 })).toThrow();
    expect(registraVisitaInput.parse({ ...input, path: workshop })).toEqual({ ...input, path: workshop });
  });

  it("rifiuta esecuzione DB senza il contesto TiDB effimero", () => {
    vi.stubEnv("MANUS_WEBDEV_TEST_ACTIVE", "0");
    try { expect(() => requireEmptyIsolatedTiDB()).toThrow(/nessun accesso al DB condiviso/); }
    finally { vi.unstubAllEnvs(); }
  });
});

describe.skipIf(!RUN_EMPTY_DB).sequential("F106 — server e migrazione su TiDB effimero vuoto", () => {
  beforeAll(async () => {
    requireEmptyIsolatedTiDB(); // Necessariamente prima di getDb / query / DDL.
    db = await getDb() ?? undefined;
    if (!db) throw new Error("F106 TiDB non disponibile: non saltare i test");
    const [tables] = await database().execute(sql`SHOW TABLES`) as any;
    expect(tables).toHaveLength(0);

    const journal = JSON.parse(readFileSync(new URL("../drizzle/meta/_journal.json", import.meta.url), "utf8"));
    const entry = journal.entries.find((item: { tag: string }) => item.tag === "0008_f106_azienda_visite");
    expect(entry).toMatchObject({ idx: 8, version: "5", breakpoints: true });
    migrationFolder = mkdtempSync(join(tmpdir(), "fallinity-f106-migration-"));
    mkdirSync(join(migrationFolder, "meta"));
    writeFileSync(join(migrationFolder, "meta", "_journal.json"), JSON.stringify({ ...journal, entries: [entry] }));
    copyFileSync(new URL("../drizzle/0008_f106_azienda_visite.sql", import.meta.url), join(migrationFolder, `${entry.tag}.sql`));
    await migrate(database(), { migrationsFolder: migrationFolder });
    for (const ddl of fixtureDDL) await database().execute(sql.raw(ddl));

    await database().insert(companies).values(companyIds.map(id => ({ id, name: `TEST F106 ${id}` })));
    await database().insert(users).values(userUuids.map(uuid => ({
      uuid, openId: `f106-${uuid}`, name: "TEST F106", activeCompanyId: companyIds[0],
    })));
    const rows = await database().select().from(users).where(inArray(users.uuid, userUuids));
    user = rows.find(item => item.uuid === userUuids[0])!;
    otherUser = rows.find(item => item.uuid === userUuids[1])!;
    expect(user).toBeTruthy(); expect(otherUser).toBeTruthy();
    actor = { companyId: companyIds[0], userId: user.id, userUuid: user.uuid };
    await database().insert(companyMemberships).values(rows.flatMap(item => companyIds.map(companyId => withCreate({
      companyId, userId: item.id, userUuid: item.uuid,
    }, { userId: item.id, roleCode: "operator" as const }))));
  }, 60_000);

  beforeEach(async () => {
    if (!db) return;
    vi.restoreAllMocks();
    await database().delete(visiteRapideAzienda).where(inArray(visiteRapideAzienda.companyId, companyIds));
    await database().delete(userModulePermissions).where(inArray(userModulePermissions.companyId, companyIds));
    await database().update(companyMemberships).set({ roleCode: "operator", attiva: true, deletedAt: null })
      .where(inArray(companyMemberships.companyId, companyIds));
    await grant(user, companyIds[0], "azienda.officina");
    await grant(otherUser, companyIds[0], "azienda.officina");
  });

  afterAll(async () => {
    vi.restoreAllMocks();
    const failures: unknown[] = [];
    try {
      if (db) {
        for (const table of [visiteRapideAzienda, userModulePermissions, companyMemberships]) {
          try { await db.delete(table).where(inArray(table.companyId, companyIds)); }
          catch (error) { failures.push(error); }
        }
        try { await db.delete(users).where(inArray(users.uuid, userUuids)); }
        catch (error) { failures.push(error); }
        try { await db.delete(companies).where(inArray(companies.id, companyIds)); }
        catch (error) { failures.push(error); }
      }
    } finally {
      if (db) {
        const pool = (db as typeof db & { $client: Pool }).$client;
        await new Promise<void>((resolve, reject) => pool.end(error => error ? reject(error) : resolve()));
      }
      if (migrationFolder) rmSync(migrationFolder, { recursive: true, force: true });
    }
    if (failures.length) throw new AggregateError(failures, "F106 cleanup incompleto");
  }, 30_000);

  it("traccia la migrazione reale una sola volta e la riesecuzione conserva i contatori", async () => {
    await makeCaller().registraVisita({ ...scope(), path: workshop });
    const before = await stored();
    await migrate(database(), { migrationsFolder: migrationFolder! });
    const migrationSQL = readFileSync(new URL("../drizzle/0008_f106_azienda_visite.sql", import.meta.url), "utf8");
    await database().execute(sql.raw(migrationSQL));
    expect(await stored()).toEqual(before);
    const [history] = await database().execute(sql`SELECT * FROM __drizzle_migrations`) as any;
    expect(history).toHaveLength(1);
    const [indexes] = await database().execute(sql`SHOW INDEX FROM visiteRapideAzienda`) as any;
    const unique = indexes.filter((row: any) => row.Key_name === "visite_rapide_azienda_company_user_path_unique");
    expect(unique.map((row: any) => row.Column_name)).toEqual(["companyId", "userUuid", "path"]);
    expect(unique.every((row: any) => row.Non_unique === 0)).toBe(true);
  });

  it("valida entrambi gli ID e richiede userId intero", () => {
    expect(visiteRapideScopeInput.parse(scope())).toEqual(scope());
    expect(() => visiteRapideScopeInput.parse({ companyId: actor.companyId })).toThrow();
    expect(() => visiteRapideScopeInput.parse({ ...scope(), userId: 1.5 })).toThrow();
    expect(() => registraVisitaInput.parse(scope())).toThrow();
  });

  it("nega entrambe le API senza autenticazione", async () => {
    const caller = makeCaller(null);
    await expect(caller.visiteRapide(scope())).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.registraVisita({ ...scope(), path: workshop })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(await stored()).toHaveLength(0);
  });

  it.each(["companyId", "userId"] as const)("scope obsoleto %s: query vuota, ok false e nessuna lettura/scrittura contatori", async key => {
    await makeCaller().registraVisita({ ...scope(), path: workshop });
    const read = vi.spyOn(coreRepository, "visiteRapide");
    const write = vi.spyOn(coreRepository, "registraVisita");
    const stale = { ...scope(), [key]: key === "companyId" ? companyIds[1] : otherUser.id };
    expect(await makeCaller().visiteRapide(stale)).toEqual([]);
    expect(await makeCaller().registraVisita({ ...stale, path: workshop })).toEqual({ ok: false });
    expect(read).not.toHaveBeenCalled(); expect(write).not.toHaveBeenCalled();
    expect((await stored())[0].count).toBe(1);
  });

  it("incrementa una riga aggregata con UUID e audit, restituendo solo Visita[] e millis", async () => {
    const start = Date.now();
    expect(await makeCaller().visiteRapide(scope())).toEqual([]);
    expect(await makeCaller().registraVisita({ ...scope(), path: workshop })).toEqual({ ok: true });
    await makeCaller().registraVisita({ ...scope(), path: workshop });
    const rows = await stored();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ companyId: actor.companyId, userUuid: actor.userUuid, path: workshop,
      count: 2, version: 2, createdBy: actor.userUuid, updatedBy: actor.userUuid, deletedAt: null, deletedBy: null });
    expect(rows[0].id).toMatch(/^[0-9a-f-]{36}$/);
    expect(rows[0].last).toBeGreaterThanOrEqual(start);
    expect(rows[0].last).toBeLessThanOrEqual(Date.now());
    expect(await makeCaller().visiteRapide(scope())).toEqual([{ path: workshop, count: 2, last: rows[0].last }]);
  });

  it("24 aperture concorrenti non perdono incrementi e mantengono una sola riga", async () => {
    const caller = makeCaller();
    const results = await Promise.allSettled(Array.from({ length: 24 }, () => caller.registraVisita({ ...scope(), path: workshop })));
    for (const result of results) {
      if (result.status === "rejected") throw result.reason;
      expect(result.value).toEqual({ ok: true });
    }
    expect(await stored()).toHaveLength(1);
    expect((await stored())[0]).toMatchObject({ count: 24, version: 24 });
  }, 30_000);

  it("last non arretra se un incremento termina con timestamp precedente", async () => {
    const future = Date.now() + 60_000;
    await database().insert(visiteRapideAzienda).values(withCreate(actor, { userUuid: actor.userUuid, path: workshop, count: 4, last: future }));
    await makeCaller().registraVisita({ ...scope(), path: workshop });
    expect((await stored())[0]).toMatchObject({ count: 5, last: future });
  });

  it("isola contatori per utente UUID anche a parità di azienda e percorso", async () => {
    await makeCaller().registraVisita({ ...scope(), path: workshop });
    const otherScope = { companyId: companyIds[0], userId: otherUser.id };
    expect(await makeCaller(otherUser).visiteRapide(otherScope)).toEqual([]);
    await makeCaller(otherUser).registraVisita({ ...otherScope, path: workshop });
    await makeCaller(otherUser).registraVisita({ ...otherScope, path: workshop });
    expect((await makeCaller().visiteRapide(scope()))[0].count).toBe(1);
    expect((await makeCaller(otherUser).visiteRapide(otherScope))[0].count).toBe(2);
  });

  it("isola aziende e rifiuta lo scope precedente dopo cambio azienda", async () => {
    await makeCaller().registraVisita({ ...scope(), path: workshop });
    const switched = { ...user, activeCompanyId: companyIds[1] };
    const caller = makeCaller(switched);
    await grant(user, companyIds[1], "azienda.officina");
    const changedScope = { companyId: companyIds[1], userId: user.id };
    expect(await caller.visiteRapide(scope())).toEqual([]);
    expect(await caller.registraVisita({ ...scope(), path: workshop })).toEqual({ ok: false });
    expect(await caller.visiteRapide(changedScope)).toEqual([]);
    await caller.registraVisita({ ...changedScope, path: workshop });
    expect((await stored())[0].count).toBe(1);
    expect((await stored({ ...actor, companyId: companyIds[1] }))[0].count).toBe(1);
  });

  it("usa il profilo corrente: permessi revocati nascondono letture e negano scritture senza azzerare il conteggio", async () => {
    const caller = makeCaller();
    await caller.registraVisita({ ...scope(), path: workshop });
    await grant(user, actor.companyId, "azienda.officina", false);
    expect(await caller.visiteRapide(scope())).toEqual([]);
    await expect(caller.registraVisita({ ...scope(), path: workshop })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect((await stored())[0].count).toBe(1);
    await grant(user, actor.companyId, "azienda.officina");
    expect((await caller.visiteRapide(scope()))[0].count).toBe(1);
  });

  it("restituisce tutti i conteggi consentiti, non solo i primi cinque", async () => {
    await database().update(companyMemberships).set({ roleCode: "company_admin" })
      .where(and(eq(companyMemberships.companyId, actor.companyId), eq(companyMemberships.userId, user.id)));
    const paths = [workshop, "/officina/interventi", "/officina/ricambi", "/officina/operatore", group, "/stalla/animali", "/stalla/dati-latte"];
    for (const path of paths) expect(await makeCaller().registraVisita({ ...scope(), path })).toEqual({ ok: true });
    expect((await makeCaller().visiteRapide(scope())).map(row => row.path).sort()).toEqual([...paths].sort());
  });

  it.each([group, "/alimentazione", "https://evil.invalid/officina/mezzi", "/officina/mezzi?x=1", "/officina/mezzi#test", "/officina/mezzi/record-1", "/sconosciuto", ""]) (
    "nega percorsi non catalogati o non autorizzati: %s", async path => {
      await expect(makeCaller().registraVisita({ ...scope(), path })).rejects.toMatchObject({ code: "FORBIDDEN" });
      expect(await stored()).toHaveLength(0);
    }
  );

  it("l’amministratore non può tracciare Alimentazione fissa né URL fuori catalogo", async () => {
    await database().update(companyMemberships).set({ roleCode: "company_admin" })
      .where(and(eq(companyMemberships.companyId, actor.companyId), eq(companyMemberships.userId, user.id)));
    for (const path of ["/alimentazione", "/super-admin", "/finanza", "https://evil.invalid"]) {
      await expect(makeCaller().registraVisita({ ...scope(), path })).rejects.toMatchObject({ code: "FORBIDDEN" });
    }
    expect(await stored()).toHaveLength(0);
  });

  it("filtra righe obsolete, non autorizzate e soft-deleted in lettura", async () => {
    await database().insert(visiteRapideAzienda).values([workshop, group, "/alimentazione", "https://evil.invalid"].map(path => withCreate(actor, {
      userUuid: actor.userUuid, path, count: 10, last: Date.now(),
    })));
    expect((await makeCaller().visiteRapide(scope())).map(row => row.path)).toEqual([workshop]);
    await database().update(visiteRapideAzienda).set({ deletedAt: new Date(), deletedBy: actor.userUuid })
      .where(and(eq(visiteRapideAzienda.companyId, actor.companyId), eq(visiteRapideAzienda.userUuid, actor.userUuid), eq(visiteRapideAzienda.path, workshop)));
    expect(await makeCaller().visiteRapide(scope())).toEqual([]);
    await makeCaller().registraVisita({ ...scope(), path: workshop });
    const revived = (await stored()).find(row => row.path === workshop)!;
    expect(revived).toMatchObject({ count: 11, deletedAt: null, deletedBy: null });
  });

  it("il service rifiuta il percorso prima di chiamare il repository", async () => {
    const write = vi.spyOn(coreRepository, "registraVisita");
    await expect(coreService.registraVisita(actor, "/alimentazione", access)).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(write).not.toHaveBeenCalled();
  });
});
