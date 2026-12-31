import { Link } from "wouter";
import {
  Baby,
  Beef,
  ChartNoAxesCombined,
  FlaskConical,
  GitCompareArrows,
  HeartPulse,
  Milk,
  Package,
  ShoppingCart,
  Stethoscope,
  Tractor,
  Truck,
  UsersRound,
  Utensils,
  Wheat,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { hasModule } from "@/lib/access";
import {
  piuUsate,
  type AccessoRapidi,
  type PercorsoRapido,
} from "@shared/aziendaRapidi";

const icons: Record<PercorsoRapido | "/alimentazione", LucideIcon> = {
  "/alimentazione": Wheat,
  "/stalla/dati-latte": Milk,
  "/stalla/gruppi": UsersRound,
  "/stalla/animali": Beef,
  "/stalla/vitelli": Baby,
  "/stalla/riproduzione": HeartPulse,
  "/stalla/sanita": Stethoscope,
  "/alimentazione/razioni": Utensils,
  "/alimentazione/distribuzione": Truck,
  "/alimentazione/alimenti": FlaskConical,
  "/alimentazione/analisi": ChartNoAxesCombined,
  "/alimentazione/confronto": GitCompareArrows,
  "/officina/mezzi": Tractor,
  "/officina/interventi": Wrench,
  "/officina/operatore": ShoppingCart,
  "/officina/ricambi": Package,
};

const alimentazione = {
  path: "/alimentazione",
  label: "Alimentazione",
} as const;
type Profilo = AccessoRapidi & { companyId: string; user: { id: number } };

export function AccessiRapidi({ access }: { access: Profilo }) {
  const { data, isLoading } = trpc.azienda.visiteRapide.useQuery(
    { companyId: access.companyId, userId: access.user.id },
    { retry: false, refetchOnWindowFocus: true }
  );
  const fixed =
    access.isCompanyAdmin ||
    hasModule(access.modules, "azienda.stalla.alimentazione");
  const links = [...(fixed ? [alimentazione] : []), ...piuUsate(access, data)];
  if (!links.length) return null;

  return (
    <nav
      aria-label="Accessi rapidi"
      className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5 [@media(max-height:810px)]:mt-3 [@media(max-height:810px)]:gap-y-1.5"
    >
      {links.map(({ path, label }) => {
        const Icon = icons[path];
        const first = path === alimentazione.path;
        const color = path.startsWith("/officina/")
          ? "text-sky-400"
          : path.startsWith("/stalla/")
            ? "text-emerald-400"
            : "text-lime-400";
        if (!first && isLoading)
          return (
            <div
              key={path}
              aria-hidden="true"
              className="min-h-12! rounded-2xl bg-white/[0.04]"
            />
          );
        return (
          <Link
            key={path}
            href={path}
            className={`flex min-h-12! min-w-0 items-center gap-2 rounded-2xl border px-2.5 py-1.5 text-[13px] min-[380px]:px-3 min-[380px]:text-sm font-semibold leading-tight transition-colors active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${first ? "border-green-500/35 bg-green-950/30 text-green-300" : "border-white/10 bg-white/[0.035] text-zinc-100 hover:bg-white/[0.07]"}`}
          >
            <Icon
              size={20}
              strokeWidth={1.9}
              aria-hidden="true"
              className={`shrink-0 ${first ? "" : color}`}
            />
            <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
