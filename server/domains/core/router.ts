import { protectedProcedure, router } from "../../_core/trpc";
import { getActor } from "../_core";
import { coreService } from "./service";
import { accessService } from "../access/service";
import { listContattiInput, createContattoInput, deleteContattoInput, companyAreasOrderScopeInput, updateCompanyAreasOrderInput, visiteRapideScopeInput, registraVisitaInput } from "./validators";

/** COMPANY — azienda attiva */
export const companyRouter = router({
  current: protectedProcedure.query(async ({ ctx }) => {
    const actor = await getActor(ctx);
    return coreService.currentCompany(actor.companyId);
  }),
});

/** AZIENDA — contatti (dipendenti/fornitori/clienti) */
export const aziendaRouter = router({
  list: protectedProcedure.input(listContattiInput).query(async ({ ctx, input }) => {
    const actor = await getActor(ctx);
    return coreService.listContatti(actor.companyId, input?.tipo);
  }),
  stats: protectedProcedure.query(async ({ ctx }) => {
    const actor = await getActor(ctx);
    return coreService.contattiStats(actor.companyId);
  }),
  create: protectedProcedure.input(createContattoInput).mutation(async ({ ctx, input }) => {
    const actor = await getActor(ctx);
    return coreService.createContatto(actor, input);
  }),
  delete: protectedProcedure.input(deleteContattoInput).mutation(async ({ ctx, input }) => {
    const actor = await getActor(ctx);
    return coreService.removeContatto(actor, input.id);
  }),
  ordineAree: protectedProcedure.input(companyAreasOrderScopeInput).query(async ({ ctx }) => {
    const actor = await getActor(ctx);
    return coreService.companyAreasOrder(actor);
  }),
  salvaOrdineAree: protectedProcedure.input(updateCompanyAreasOrderInput).mutation(async ({ ctx, input }) => {
    const actor = await getActor(ctx);
    return coreService.saveCompanyAreasOrder(actor, input);
  }),
  visiteRapide: protectedProcedure.input(visiteRapideScopeInput).query(async ({ ctx, input }) => {
    const actor = await getActor(ctx);
    if (input.companyId !== actor.companyId || input.userId !== actor.userId) return [];
    const access = await accessService.profile(actor, ctx.user);
    return coreService.visiteRapide(actor, access);
  }),
  registraVisita: protectedProcedure.input(registraVisitaInput).mutation(async ({ ctx, input }) => {
    const actor = await getActor(ctx);
    if (input.companyId !== actor.companyId || input.userId !== actor.userId) return { ok: false as const };
    const access = await accessService.profile(actor, ctx.user);
    return coreService.registraVisita(actor, input.path, access);
  }),
});

/** DASHBOARD — KPI globali Home */
export const dashboardRouter = router({
  kpi: protectedProcedure.query(async ({ ctx }) => {
    const actor = await getActor(ctx);
    return coreService.dashboardKpi(actor.companyId);
  }),
  chartData: protectedProcedure.query(async ({ ctx }) => {
    const actor = await getActor(ctx);
    return coreService.chartData(actor.companyId);
  }),
  recentActivity: protectedProcedure.query(async ({ ctx }) => {
    const actor = await getActor(ctx);
    return coreService.recentActivity(actor.companyId);
  }),
});
