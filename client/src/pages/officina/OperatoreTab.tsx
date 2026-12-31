import { catalogoPerMezzo, pertinente } from "@shared/officinaCatalogo";
import { NomeMezzo } from "./MezzoIcon";
import { useOfficinaPermissions } from "./OfficinaLayout";
import { useEffect, useMemo, useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  ArrowLeft, ArrowRight, Camera, Check, ChevronRight, CircleDot, Cpu, Droplets,
  Gauge, Minus, Package, Plus, RotateCcw, ShoppingCart, Trash2,
  ScanLine, Wrench, Zap,
} from "lucide-react";
import { toast } from "sonner";
import { C, eur } from "./shared";
import { MezzoPhotoImage } from "./MezzoPhoto";
import { iconaMezzo, immagineMezzo, type MezzoVisivo } from "./mezzoImages";
import { findArticleByScanCode } from "./scanner";

type BarcodeDetectorLike = {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
};
type BarcodeDetectorConstructor = {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
  getSupportedFormats?: () => Promise<string[]>;
};

declare global {
  interface Window {
    BarcodeDetector?: BarcodeDetectorConstructor;
  }
}

type Step = "categoria" | "mezzo" | "reparto" | "famiglia" | "sottocategoria" | "articoli";
type Cart = Record<string, number>;

const REPARTO_ICONS: Record<string, any> = {
  "Elettronica ed elettrico": Zap,
  Idraulica: Droplets,
  Meccanica: Wrench,
  Motore: Gauge,
  "Trasmissione e cambio": Cpu,
};

function labelCategoria(value: string) {
  const lower = value.toLowerCase();
  if (/^trattor[ei]$/.test(lower)) return "Trattori";
  if (/^attrezz[oi]$/.test(lower)) return "Attrezzi";
  if (/^rimorchi[o]?$/.test(lower)) return "Rimorchi";
  if (/^semovent[ei]$/.test(lower)) return "Macchine semoventi";
  return value;
}

export default function OperatoreTab() {
  const { canEdit, canSeeCosts } = useOfficinaPermissions();
  const [step, setStep] = useState<Step>("categoria");
  const [categoria, setCategoria] = useState<string | null>(null);
  const [mezzoId, setMezzoId] = useState<string | null>(null);
  const [reparto, setReparto] = useState<string | null>(null);
  const [famiglia, setFamiglia] = useState<string | null>(null);
  const [sottocategoria, setSottocategoria] = useState<string | null>(null);
  const [cart, setCart] = useState<Cart>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanInput, setScanInput] = useState("");
  const [scannerState, setScannerState] = useState<"idle" | "starting" | "scanning" | "error">("idle");
  const [scannerMessage, setScannerMessage] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const attemptFingerprintRef = useRef<string | null>(null);
  const [attemptKey, setAttemptKey] = useState(() => `operator-${crypto.randomUUID()}`);
  const [interventoId, setInterventoId] = useState("");
  const [nuovaDescrizione, setNuovaDescrizione] = useState("");
  const [success, setSuccess] = useState<{ id: string; costo: number } | null>(null);
  const utils = trpc.useUtils();
  const { data, isLoading, isError } = trpc.officina.operatore.catalogo.useQuery();
  const conferma = trpc.officina.operatore.confermaPrelievo.useMutation({
    onSuccess: async (result) => {
      attemptFingerprintRef.current = null;
      setCart({});
      setAttemptKey(`operator-${crypto.randomUUID()}`);
      setCartOpen(false);
      setSuccess({ id: result.prelievoId, costo: result.costoTotale });
      await utils.officina.operatore.catalogo.invalidate();
      await utils.officina.ricambi.list.invalidate();
      await utils.officina.dashboard.invalidate();
      await utils.officina.macchine.invalidate();
      await utils.officina.interventi.invalidate();
      await utils.magazzino.invalidate();
      toast.success(result.duplicate ? "Prelievo già registrato: nessun doppio scarico" : "Prelievo confermato e giacenze aggiornate");
    },
    onError: (error) => toast.error(error.message || "Impossibile confermare il prelievo"),
  });

  const mezzo = useMemo(() => {
    for (const group of data?.categorie ?? []) {
      const item = group.mezzi.find((m) => m.id === mezzoId);
      if (item) return { ...item, categoria: group.nome };
    }
  }, [data, mezzoId]);
  const gruppoCategoria = data?.categorie.find((group) => group.nome === categoria);
  const { articoli, reparti } = useMemo(
    () => catalogoPerMezzo(data?.articoli ?? [], mezzo?.id ?? null),
    [data, mezzo?.id],
  );
  const repartoData = reparti.find((item) => item.nome === reparto);
  const famigliaData = repartoData?.famiglie.find((item) => item.nome === famiglia);
  const selectedArticles = useMemo(() => articoli.filter((part) => {
    if (part.reparto !== reparto) return false;
    if (part.famiglia !== famiglia) return false;
    if (sottocategoria !== null && (part.sottocategoria ?? "") !== sottocategoria) return false;
    return true;
  }), [articoli, reparto, famiglia, sottocategoria]);
  const ancheSenzaSottocategoria = articoli.some(p => p.reparto === reparto && p.famiglia === famiglia && !p.sottocategoria);
  const cartRows = useMemo(() => (data?.articoli ?? []).filter((part) => cart[part.id] > 0).map((part) => ({ part, quantita: cart[part.id] })), [data, cart]);
  const cartNonValido = Object.keys(cart).length !== cartRows.length || cartRows.some(({part}) => !mezzo || !pertinente(part, mezzo.id));
  const cartCount = cartRows.reduce((sum, row) => sum + row.quantita, 0);
  const cartTotal = cartRows.reduce((sum, row) => sum + row.quantita * (row.part.costoUnitario ?? 0), 0);
  const openInterventi = (data?.interventiAperti ?? []).filter((item) => item.macchinaId === mezzoId);

  function closeScanner() {
    if (scanTimerRef.current !== null) window.clearTimeout(scanTimerRef.current);
    scanTimerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setScannerOpen(false);
    setScannerState("idle");
    setScannerMessage("");
  }

  function selectScannedArticle(rawValue: string) {
    const article = findArticleByScanCode(articoli, rawValue);
    if (!article) {
      setScannerState("error");
      setScannerMessage(`Nessun ricambio disponibile con codice “${rawValue.trim()}” per il mezzo selezionato.`);
      return false;
    }
    if (article.quantitaDisponibile <= 0) {
      setScannerState("error");
      setScannerMessage(`${article.nome} è esaurito e non può essere aggiunto al prelievo.`);
      return false;
    }
    add(article.id);
    closeScanner();
    toast.success(`${article.nome} aggiunto al carrello`);
    return true;
  }

  function submitManualScan(event: React.FormEvent) {
    event.preventDefault();
    if (!scanInput.trim()) return;
    selectScannedArticle(scanInput);
  }

  useEffect(() => {
    if (!scannerOpen) return;
    let cancelled = false;
    async function startCamera() {
      setScannerState("starting");
      setScannerMessage("");
      if (!navigator.mediaDevices?.getUserMedia) {
        setScannerState("error");
        setScannerMessage("La fotocamera non è disponibile in questo browser. Inserisci il codice manualmente.");
        return;
      }
      if (!window.BarcodeDetector) {
        setScannerState("error");
        setScannerMessage("Questo browser non supporta la lettura automatica. Inserisci il codice manualmente o usa Chrome/Edge aggiornato.");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (!videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setScannerState("scanning");
        const requestedFormats = ["qr_code", "ean_13", "ean_8", "code_128", "code_39", "upc_a", "upc_e", "itf_14", "data_matrix", "pdf417", "aztec"];
        const supportedFormats = await window.BarcodeDetector.getSupportedFormats?.();
        const formats = supportedFormats?.length ? requestedFormats.filter((format) => supportedFormats.includes(format)) : requestedFormats;
        const detector = new window.BarcodeDetector(formats.length ? { formats } : undefined);
        const detect = async () => {
          if (cancelled || !videoRef.current || scannerState === "error") return;
          try {
            const codes = await detector.detect(videoRef.current);
            const value = codes[0]?.rawValue;
            if (value && selectScannedArticle(value)) return;
          } catch {
            // Il frame può essere ancora vuoto o non leggibile: riprova al frame successivo.
          }
          scanTimerRef.current = window.setTimeout(detect, 180);
        };
        scanTimerRef.current = window.setTimeout(detect, 180);
      } catch (error) {
        setScannerState("error");
        setScannerMessage(error instanceof DOMException && error.name === "NotAllowedError" ? "Permesso fotocamera negato. Abilitalo nelle impostazioni del browser oppure inserisci il codice manualmente." : "Non riesco ad aprire la fotocamera. Inserisci il codice manualmente.");
      }
    }
    void startCamera();
    return () => {
      cancelled = true;
      if (scanTimerRef.current !== null) window.clearTimeout(scanTimerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [scannerOpen, articoli]);

  function chooseMezzo(id: string) {
    if (id !== mezzoId) {
      const righe = Object.keys(cart);
      if (righe.length) {
        const ammessi = new Set(catalogoPerMezzo(data?.articoli ?? [], id).articoli.map(p => p.id));
        const esclusi = righe.filter(key => !ammessi.has(key));
        const messaggio = esclusi.length === 0
          ? "Associare il carrello al nuovo mezzo?"
          : `Ricambi non disponibili per il nuovo mezzo: ${esclusi.length}. Rimuoverli dal carrello e cambiare mezzo?`;
        if (!window.confirm(messaggio)) return;
        if (esclusi.length) setCart(Object.fromEntries(Object.entries(cart).filter(([key]) => ammessi.has(key))));
      }
      setInterventoId("");
      setNuovaDescrizione("");
      setMezzoId(id);
    }
    setReparto(null);
    setFamiglia(null);
    setSottocategoria(null);
    setSuccess(null);
    setStep("reparto");
  }
  function add(partId: string) {
    const part = articoli.find((item) => item.id === partId);
    if (!part || !canEdit || conferma.isPending) return;
    setCart((current) => {
      const next = (current[partId] ?? 0) + 1;
      if (next > part.quantitaDisponibile) {
        toast.error(`Disponibilità massima: ${part.quantitaDisponibile}`);
        return current;
      }
      return { ...current, [partId]: next };
    });
  }
  function change(partId: string, delta: number) {
    const part = data?.articoli.find((item) => item.id === partId);
    if (!part || !canEdit || conferma.isPending) return;
    setCart((current) => {
      const next = Math.max(0, (current[partId] ?? 0) + delta);
      if (next > part.quantitaDisponibile) return current;
      const result = { ...current };
      if (next === 0) delete result[partId];
      else result[partId] = next;
      return result;
    });
  }
  function clearCart() {
    attemptFingerprintRef.current = null;
    setCart({});
    setAttemptKey(`operator-${crypto.randomUUID()}`);
  }
  function back() {
    if (step === "articoli") setStep(sottocategoria !== null ? "sottocategoria" : "famiglia");
    else if (step === "sottocategoria") setStep("famiglia");
    else if (step === "famiglia") setStep("reparto");
    else if (step === "reparto") setStep("mezzo");
    else if (step === "mezzo") setStep("categoria");
  }
  function homeMenu() {
    setStep("categoria");
    setCategoria(null); setReparto(null); setFamiglia(null); setSottocategoria(null); setSuccess(null);
  }
  function goToArticles(selected: { sottocategorie: (string | null)[] }) {
    const hasSub = selected.sottocategorie.length > 0;
    setStep(hasSub ? "sottocategoria" : "articoli");
  }
  function confirm() {
    if (!mezzoId || !cartRows.length || !canEdit || conferma.isPending) return;
    if (cartNonValido) {
      toast.error("I ricambi disponibili sono cambiati. Controlla il carrello prima del prelievo."); return;
    }
    if (cartRows.some((row) => row.quantita > row.part.quantitaDisponibile)) {
      toast.error("Una giacenza è cambiata: riduci la quantità e riprova"); return;
    }
    if (!interventoId && nuovaDescrizione.trim().length < 3) {
      toast.error("Seleziona un intervento o descrivine uno nuovo"); return;
    }
    if (!window.confirm(`Confermare il prelievo di ${cartCount} pezzi per ${mezzo?.nome}? Le giacenze verranno scaricate ora.`)) return;
    const fingerprint = JSON.stringify({ mezzoId, interventoId, nuovaDescrizione, cart });
    const key = attemptFingerprintRef.current && attemptFingerprintRef.current !== fingerprint ? `operator-${crypto.randomUUID()}` : attemptKey;
    attemptFingerprintRef.current = fingerprint;
    if (key !== attemptKey) setAttemptKey(key);
    conferma.mutate({
      idempotencyKey: key,
      macchinaId: mezzoId,
      interventoId: interventoId || undefined,
      nuovoIntervento: interventoId ? undefined : { descrizione: nuovaDescrizione.trim(), tipo: "manutenzione" },
      righe: cartRows.map((row) => ({ ricambioId: row.part.id, quantita: row.quantita })),
    });
  }

  if (isLoading) return <div className="py-20 text-center text-sm" style={{ color: C.textFaint }}>Caricamento catalogo operativo…</div>;
  if (isError || !data) return <div className="rounded-xl p-5 text-sm" style={{ background: `${C.red}12`, border: `1px solid ${C.red}35`, color: C.text }}>Catalogo non disponibile. Verifica i permessi dell’azienda attiva.</div>;

  return (
    <div className="space-y-4 pb-24">
      {mezzo && <div className="sticky top-14 z-20 flex min-h-12 items-center gap-2 rounded-xl border px-3 py-2" style={{ background: C.panelDark, borderColor: C.border }}><span className="block h-10 w-14 shrink-0 overflow-hidden rounded-lg"><MezzoPhotoImage mezzo={mezzo} /></span><span className="min-w-0 flex-1"><strong className="block text-sm [overflow-wrap:anywhere]" style={{ color: C.text }}><NomeMezzo mezzo={mezzo} /></strong><span className="text-[10px]" style={{ color: C.textDim }}>{[mezzo.marca, mezzo.modello].filter(Boolean).join(" · ")}</span></span><button onClick={homeMenu} className="min-h-10 px-2 text-xs" style={{ color: C.green }}>Cambia</button></div>}
      {!canEdit && <p className="text-xs" style={{ color: C.gold }}>Accesso in sola lettura: il prelievo è riservato agli operatori autorizzati.</p>}

      <div className="flex flex-wrap items-center gap-1 text-[11px]" aria-label="Percorso operatore">
        <button onClick={homeMenu} className="whitespace-nowrap" style={{ color: step === "categoria" ? C.green : C.textFaint }}>Categorie</button>
        {mezzo && <><ChevronRight size={13} style={{ color: C.textFaint }} /><button onClick={() => { setCategoria(mezzo.categoria); setStep("mezzo"); }} className="whitespace-nowrap" style={{ color: step === "mezzo" ? C.green : C.textDim }}>Mezzo</button></>}
        {reparto && <><ChevronRight size={13} style={{ color: C.textFaint }} /><button onClick={() => setStep("reparto")} className="whitespace-nowrap" style={{ color: ["reparto", "famiglia", "sottocategoria", "articoli"].includes(step) ? C.green : C.textDim }}>{reparto}</button></>}
        {famiglia && <><ChevronRight size={13} style={{ color: C.textFaint }} /><span className="whitespace-nowrap" style={{ color: C.textDim }}>{famiglia}</span></>}
      </div>

      {success && (
        <div className="rounded-2xl p-5" style={{ background: `${C.green}12`, border: `1px solid ${C.green}45` }}>
          <div className="flex items-start gap-3"><div className="rounded-full p-2" style={{ background: `${C.green}20`, color: C.green }}><Check size={20} /></div><div><p className="font-semibold" style={{ color: C.text }}>Prelievo registrato</p><p className="mt-1 text-xs" style={{ color: C.textDim }}>Giacenze, storico intervento e costo attribuito aggiornati. Nessuna nuova spesa Finanza è stata generata.</p>{canSeeCosts && <p className="mt-2 text-xs" style={{ color: C.green }}>Costo materiali: {eur(success.costo)}</p>}</div></div>
          <Button onClick={() => { setSuccess(null); setReparto(null); setFamiglia(null); setSottocategoria(null); setStep("reparto"); }} className="mt-4 w-full" style={{ background: C.green, color: C.bgDeep }}><RotateCcw size={15} /> Nuovo prelievo</Button>
        </div>
      )}

      {!success && step === "categoria" && <PanelTitle title="1 · Categoria mezzo" hint="Scegli il tipo di mezzo su cui stai lavorando" />}
      {!success && step === "categoria" && <div className="grid grid-cols-2 gap-3">
        {data.categorie.map((group) => {
          // Una categoria libera può usare il tipo di un suo mezzo, mai la foto privata come copertina.
          const category = { nome: group.nome };
          const sample = immagineMezzo(category) || iconaMezzo(category) ? undefined : group.mezzi.find((m) => immagineMezzo(m));
          return <MezzoTile key={group.nome} mezzo={sample ? { nome: sample.nome, modello: sample.modello } : category}
            title={labelCategoria(group.nome)} detail={`${group.mezzi.length} ${group.mezzi.length === 1 ? "mezzo" : "mezzi"}`}
            onClick={() => { setCategoria(group.nome); setStep("mezzo"); }} />;
        })}
      </div>}

      {!success && step === "mezzo" && <>
        <PanelTitle title="2 · Mezzo aziendale" hint="Il nome è quello registrato nell’anagrafica mezzi" onBack={back} />
        <div className="grid grid-cols-2 gap-3">
          {gruppoCategoria?.mezzi.map((item) => <MezzoTile key={item.id} mezzo={{ ...item, categoria: gruppoCategoria.nome }}
            title={item.nome} detail={[item.marca, item.modello].filter(Boolean).join(" · ") || item.stato}
            onClick={() => chooseMezzo(item.id)} />)}
        </div>
      </>}

      {!success && step === "reparto" && <>
        <PanelTitle title="3 · Reparto" hint="Ricambi disponibili per il mezzo selezionato" onBack={back} />
        {reparti.length ? <div className="grid grid-cols-2 gap-3">
          {reparti.map(item => {
            const Icon = REPARTO_ICONS[item.nome] ?? Package;
            const n = item.famiglie.length;
            return <Tile key={item.nome} icon={Icon} title={item.nome}
              detail={n === 1 ? "1 famiglia" : `${n} famiglie`} color={C.blue}
              onClick={() => { setReparto(item.nome); setFamiglia(null); setSottocategoria(null); setStep("famiglia"); }} />;
          })}
        </div> : <div role="status" className="rounded-xl border p-4 text-sm" style={{ borderColor: C.border, background: C.panel }}>
          <p style={{ color: C.text }}>Nessun ricambio disponibile per questo mezzo.</p>
          <p className="mt-1 text-xs" style={{ color: C.textDim }}>Controlla le giacenze e il campo Compatibilità in Officina → Ricambi.</p>
        </div>}
      </>}

      {!success && step === "famiglia" && <><PanelTitle title="4 · Famiglia ricambi" hint="Scegli la famiglia da prelevare" onBack={back} /> <div className="grid grid-cols-2 gap-3">{repartoData?.famiglie.map((item) => <Tile key={item.nome} icon={Package} title={item.nome} detail={item.sottocategorie.length === 1 ? "1 sottocategoria" : item.sottocategorie.length ? `${item.sottocategorie.length} sottocategorie` : "Articoli disponibili"} color={C.orange} onClick={() => { setFamiglia(item.nome); setSottocategoria(null); goToArticles(item); }} />)}</div></>}

      {!success && step === "sottocategoria" && <><PanelTitle title="5 · Sottocategoria" hint="Le sottocategorie sono mostrate solo quando configurate" onBack={back} /> <div className="grid grid-cols-2 gap-3">{(famigliaData?.sottocategorie ?? []).map((item) => <Tile key={item} icon={CircleDot} title={item} detail="Articoli disponibili" color={C.orange} onClick={() => { setSottocategoria(item); setStep("articoli"); }} />)}
        {ancheSenzaSottocategoria && <Tile icon={Package} title="Senza sottocategoria" detail="Articoli disponibili" color={C.orange} onClick={() => { setSottocategoria(""); setStep("articoli"); }} />}
      </div></>}

      {!success && step === "articoli" && <><PanelTitle title="6 · Articoli disponibili" hint="Tocca una scheda o scansiona il codice del ricambio" onBack={back} /> <button onClick={() => { setScanInput(""); setScannerState("idle"); setScannerOpen(true); }} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-transform active:scale-[0.98]" style={{ background: `${C.blue}18`, color: C.blue, border: `1px solid ${C.blue}55` }}><ScanLine size={18} /> Scansiona barcode / QR</button> <div className="grid grid-cols-2 gap-3">{selectedArticles.map((part) => <button key={part.id} onClick={() => add(part.id)} disabled={!canEdit} className="min-h-[94px] rounded-xl p-3 text-left transition-transform active:scale-[0.98]" style={{ background: C.panel, border: `1px solid ${cart[part.id] ? C.green : C.border}` }}><div className="flex items-start justify-between gap-2"><div className="rounded-lg p-2" style={{ background: `${C.orange}18`, color: C.orange }}><Package size={17} /></div>{cart[part.id] ? <Badge style={{ background: `${C.green}20`, color: C.green }}>×{cart[part.id]}</Badge> : <Plus size={16} style={{ color: C.green }} />}</div><p className="mt-3 text-sm font-semibold leading-tight" style={{ color: C.text }}>{part.nome}</p><p className="mt-1 text-[11px]" style={{ color: C.textFaint }}>{part.codice} · disp. {part.quantitaDisponibile}</p></button>)}</div>{selectedArticles.length === 0 && <div className="py-12 text-center text-sm" style={{ color: C.textFaint }}>Nessun articolo disponibile in questa selezione.</div>}</>}

      <Sheet open={scannerOpen} onOpenChange={(open) => open ? setScannerOpen(true) : closeScanner()}>
        <SheetContent side="bottom" className="max-h-[92dvh] overflow-y-auto pb-[max(1.5rem,env(safe-area-inset-bottom))]" style={{ background: C.bgDeep, borderColor: C.border }}>
          <SheetHeader><SheetTitle style={{ color: C.text }}>Scansiona ricambio</SheetTitle></SheetHeader>
          <div className="mt-4 space-y-4">
            <div className="relative overflow-hidden rounded-2xl" style={{ background: "#050807", border: `1px solid ${C.blue}55`, aspectRatio: "4 / 3" }}>
              <video ref={videoRef} muted playsInline className="h-full w-full object-cover" aria-label="Anteprima fotocamera per scansione barcode" />
              <div className="pointer-events-none absolute inset-[18%] rounded-2xl" style={{ border: `2px solid ${C.blue}`, boxShadow: `0 0 0 999px ${C.bgDeep}55` }} />
              {scannerState === "starting" && <div className="absolute inset-0 grid place-items-center bg-black/45 text-sm" style={{ color: C.text }}>Avvio fotocamera…</div>}
            </div>
            <div className="flex items-center gap-2 text-xs" style={{ color: scannerState === "error" ? C.red : C.textDim }}><Camera size={15} />{scannerState === "scanning" ? "Inquadra il barcode o QR del ricambio" : scannerMessage || "Consenti l’accesso alla fotocamera per iniziare"}</div>
            <div className="flex items-center gap-3"><div className="h-px flex-1" style={{ background: C.border }} /><span className="text-[10px] uppercase tracking-wider" style={{ color: C.textFaint }}>oppure inserisci il codice</span><div className="h-px flex-1" style={{ background: C.border }} /></div>
            <form onSubmit={submitManualScan} className="flex gap-2"><Input value={scanInput} onChange={(event) => { setScanInput(event.target.value); if (scannerState === "error") setScannerState("idle"); }} placeholder="Codice articolo o valore QR" autoComplete="off" className="h-12 bg-input border-border" /><Button type="submit" className="h-12 shrink-0 gap-2" style={{ background: C.blue, color: C.bgDeep }}><ScanLine size={16} /> Cerca</Button></form>
            <button type="button" onClick={closeScanner} className="w-full py-2 text-xs" style={{ color: C.textDim }}>Chiudi scanner</button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={cartOpen} onOpenChange={setCartOpen}><SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto pb-[max(1.5rem,env(safe-area-inset-bottom))]" style={{ background: C.bgDeep, borderColor: C.border, padding: "16px 16px max(16px, env(safe-area-inset-bottom))" }}><SheetHeader><SheetTitle style={{ color: C.text }}>Carrello prelievo · {mezzo?.nome ?? "Nessun mezzo"}</SheetTitle></SheetHeader><div className="mt-4 space-y-4">{cartNonValido && <div role="alert" className="text-sm" style={{ color: C.gold }}>Il catalogo è cambiato. Alcuni ricambi non sono più disponibili per questo mezzo. <button type="button" className="min-h-11 underline" onClick={() => setCart(Object.fromEntries(articoli.filter(p => cart[p.id]).map(p => [p.id, cart[p.id]])))}>Rimuovi i ricambi non disponibili</button></div>}{cartRows.length === 0 && !cartNonValido ? <p className="py-8 text-center text-sm" style={{ color: C.textFaint }}>Il carrello è vuoto.</p> : <>{cartRows.map(({ part, quantita }) => <div key={part.id} className="flex items-center gap-3 rounded-xl p-3" style={{ background: C.panel, border: `1px solid ${C.border}` }}><div className="min-w-0 flex-1"><p className="text-sm font-medium truncate" style={{ color: C.text }}>{part.nome}</p><p className="text-xs" style={{ color: C.textFaint }}>{canSeeCosts ? `${eur(part.costoUnitario ?? 0)} · ` : ""}disponibilità {part.quantitaDisponibile}</p></div><div className="flex items-center gap-2"><button onClick={() => change(part.id, -1)} className="h-11 w-11 shrink-0 rounded-lg flex items-center justify-center" style={{ background: C.inner, color: C.text }} aria-label={`Riduci ${part.nome}`}><Minus size={15} /></button><span className="w-6 text-center text-sm font-semibold" style={{ color: C.text }}>{quantita}</span><button onClick={() => change(part.id, 1)} className="h-11 w-11 shrink-0 rounded-lg flex items-center justify-center" style={{ background: `${C.green}20`, color: C.green }} aria-label={`Aumenta ${part.nome}`}><Plus size={15} /></button></div></div>)}{canSeeCosts && <div className="flex items-center justify-between border-t pt-3" style={{ borderColor: C.border }}><span className="text-sm" style={{ color: C.textDim }}>Totale materiali</span><strong style={{ color: C.gold }}>{eur(cartTotal)}</strong></div>}<div className="space-y-3"><label className="text-xs font-medium" style={{ color: C.textDim }}>Intervento associato</label>{openInterventi.length > 0 && <select value={interventoId} onChange={(event) => setInterventoId(event.target.value)} className="h-11 w-full rounded-xl px-3 text-sm" style={{ background: C.inner, color: C.text, border: `1px solid ${C.border}` }}><option value="">Crea nuovo intervento</option>{openInterventi.map((item) => <option key={item.id} value={item.id}>{item.codice} · {item.descrizione}</option>)}</select>}{!interventoId && <Input value={nuovaDescrizione} onChange={(event) => setNuovaDescrizione(event.target.value)} placeholder="Descrizione nuovo intervento" className="bg-input border-border" />}</div><Button onClick={confirm} disabled={cartNonValido || !cartRows.length || !canEdit || conferma.isPending} className="h-12 w-full gap-2" style={{ background: C.green, color: C.bgDeep }}>{conferma.isPending ? "Conferma in corso…" : <><Check size={17} /> Conferma e scarica</>}</Button><button onClick={() => setCartOpen(false)} className="min-h-11 w-full text-xs" style={{ color: C.green }}>Continua prelievo</button><button onClick={clearCart} className="flex min-h-11 w-full items-center justify-center gap-2 py-2 text-xs" style={{ color: C.red }}><Trash2 size={14} /> Svuota carrello</button></>}</div></SheetContent></Sheet>

      {!success && <div className="fixed left-1/2 z-30 w-[min(720px,calc(100%-2rem))] -translate-x-1/2" style={{ bottom: "calc(4.5rem + env(safe-area-inset-bottom))" }}><button onClick={() => { toast.dismiss(); setCartOpen(true); }} className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 shadow-2xl" style={{ background: C.green, color: C.bgDeep, minHeight: 56 }}><ShoppingCart size={20} /><span className="flex-1 text-left text-sm font-bold">Carrello ricambi — {cartCount} {cartCount === 1 ? "pezzo" : "pezzi"}</span><ArrowRight size={17} /></button></div>}

    </div>
  );
}

function PanelTitle({ title, hint, onBack }: { title: string; hint: string; onBack?: () => void }) {
  return <div className="flex items-start gap-3"><div className="min-w-0 flex-1"><h3 className="text-base font-semibold" style={{ color: C.text }}>{title}</h3><p className="mt-1 text-xs" style={{ color: C.textDim }}>{hint}</p></div>{onBack && <button onClick={onBack} className="flex h-11 shrink-0 items-center gap-1 rounded-lg px-3 text-xs" style={{ background: C.inner, color: C.textDim }}><ArrowLeft size={14} /> Indietro</button>}</div>;
}

function Tile({ icon: Icon, title, detail, color, onClick }: { icon: any; title: string; detail: string; color: string; onClick: () => void }) {
  return <button onClick={onClick} className="flex min-h-[94px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-3 text-center transition-transform active:scale-[0.98]" style={{ background: C.panel, borderColor: C.border, minHeight: 94 }}><Icon size={25} style={{ color }} /><span className="text-sm font-semibold leading-tight" style={{ color: C.text }}>{title}</span><span className="text-[10px] leading-tight" style={{ color: C.textDim }}>{detail}</span></button>;
}

function MezzoTile({ mezzo, title, detail, onClick }: {
  mezzo: MezzoVisivo; title: string; detail: string; onClick: () => void;
}) {
  return <button type="button" onClick={onClick}
    className="flex min-w-0 flex-col overflow-hidden rounded-xl border text-center transition-transform active:scale-[0.98]"
    style={{ background: C.panel, borderColor: C.border }}>
    <span className="block aspect-[3/2] w-full"><MezzoPhotoImage mezzo={mezzo} /></span>
    <span className="flex w-full flex-1 flex-col items-center justify-center gap-1 px-2 py-2.5 [overflow-wrap:anywhere]">
      <span className="text-sm font-semibold leading-tight" style={{ color: C.text }}><NomeMezzo mezzo={mezzo} label={title} centered /></span>
      <span className="text-[11px] leading-tight" style={{ color: C.textDim }}>{detail}</span>
    </span>
  </button>;
}
