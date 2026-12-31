import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { puoAprire } from "@shared/aziendaRapidi";
import { trpc } from "@/lib/trpc";

// Montato una volta nel layout autenticato: anche le aperture dai normali menu contano.
export function VisiteAzienda() {
  const [path] = useLocation();
  const { data: access } = trpc.access.me.useQuery();
  const utils = trpc.useUtils();
  const { mutate } = trpc.azienda.registraVisita.useMutation({
    retry: false,
    onSuccess(result, { companyId, userId }) {
      if (result.ok)
        void utils.azienda.visiteRapide.invalidate({ companyId, userId });
    },
  });
  const previous = useRef<string | null>(null);
  const firstPath = useRef(path);

  useEffect(() => {
    if (!access) return;
    const { companyId, user } = access;
    const key = `${companyId}:${user.id}:${path}`;
    if (previous.current === key) return;
    const nav = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    const reloaded =
      !previous.current && path === firstPath.current && nav?.type === "reload";
    previous.current = key;
    if (reloaded || !navigator.onLine || !puoAprire(path, access)) return;
    mutate({ companyId, userId: user.id, path });
  }, [access, path, mutate]);
  return null;
}
