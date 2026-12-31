// Fallinity FEOS — Service Worker minimale
// Fallinity PWA: viene memorizzata soltanto la shell dell'app.
// API, autenticazione e file utente restano sempre network-only.
const buildVersion = new URL(self.location.href).searchParams.get("v") || "fase-107-immagini-operatore";
const safeVersion = buildVersion.replace(/[^a-zA-Z0-9_-]/g, "-");
const SHELL_CACHE = `fallinity-shell-${safeVersion}`;
const RUNTIME_CACHE = `fallinity-runtime-${safeVersion}`;
const FALLINITY_CACHE_PREFIX = "fallinity-";
const APP_SHELL = [
  "/",
  "/manifest.webmanifest",
  "/manus-storage/fallinity-app-icon-192_3ee5c98d.png",
  "/manus-storage/fallinity-app-icon-512_27951f8d.png",
  "/manus-storage/fallinity-app-icon-maskable-512_b68425d6.png",
  "/manus-storage/fallinity-apple-touch-icon_95fb98f5.png",
  "/manus-storage/finance-manual-entry_50e37e4c.png",
  "/manus-storage/finance-ai-entry_833a1992.png",
  "/manus-storage/dati-stalla-dashboard_e7198686.jpg",
  "/manus-storage/riproduzione_e5015a4c.jpg",
  "/manus-storage/vitelli_fb9a167e.jpg",
  "/manus-storage/gruppi_81c45d0c.jpg",
  "/manus-storage/sanita_9ab86209.jpg",
  "/manus-storage/alimentazione_71b16042.jpg",
  "/manus-storage/public/async-images/Dvp9yuczS7RR9obJKbwICB/image-1.webp",
  "/manus-storage/officina-mezzi-card_2aaf0eca.jpg",
  "/manus-storage/officina-interventi-card_0cd91977.jpg",
  "/manus-storage/officina-ricambi-card_7d786495.jpg",
  "/manus-storage/feeding-ref100-razioni_4912de69.jpg",
  "/manus-storage/feeding-ref100-distribuzione_2070bdde.jpg",
  "/manus-storage/feeding-ref100-alimenti_f3e2b3c5.jpg",
  "/manus-storage/feeding-ref100-analisi_0785d3bc.jpg",
];
// Illustrazioni pubbliche di Officina: cache al primo utilizzo, mai foto degli utenti.
const PUBLIC_BRAND_ASSETS = new Set([
  "/manus-storage/public/async-images/Dvp9yuczS7RR9obJKbwICB/image-2.webp",
  "/manus-storage/public/async-images/Dvp9yuczS7RR9obJKbwICB/image-3.webp",
  "/manus-storage/public/async-images/Dvp9yuczS7RR9obJKbwICB/image-4.webp",
  "/manus-storage/public/async-images/Dvp9yuczS7RR9obJKbwICB/image-5.webp",
  "/manus-storage/public/async-images/JMkkMCy0jkfA8yssIWfQ78/image-1.webp",
  "/manus-storage/public/async-images/JMkkMCy0jkfA8yssIWfQ78/image-2.webp",
  "/manus-storage/public/async-images/JMkkMCy0jkfA8yssIWfQ78/image-3.webp",
  "/manus-storage/public/async-images/JMkkMCy0jkfA8yssIWfQ78/image-4.webp",
  "/manus-storage/public/async-images/JMkkMCy0jkfA8yssIWfQ78/image-5.webp",
  "/manus-storage/public/async-images/TH618bdCdKpjwfiAkdAxdJ/image-1.webp",
  "/manus-storage/public/async-images/TH618bdCdKpjwfiAkdAxdJ/image-2.webp",
  "/manus-storage/public/async-images/TH618bdCdKpjwfiAkdAxdJ/image-3.webp",
  "/manus-storage/public/async-images/TH618bdCdKpjwfiAkdAxdJ/image-4.webp",
  "/manus-storage/public/off104-aratro_9dda8e9e.webp",
  "/manus-storage/public/off104-botte_f33c87f3.webp",
  "/manus-storage/public/off104-caricatore_027cb053.webp",
  "/manus-storage/public/off104-falciatrice_f4cde478.webp",
  "/manus-storage/public/off104-mietitrebbia_54bad464.webp",
  "/manus-storage/public/off104-piantatrice_e081d86e.webp",
  "/manus-storage/public/off104-pressa_dd9d711f.webp",
  "/manus-storage/public/off104-rimorchio_4045dc8b.webp",
  "/manus-storage/public/off104-seminatrice_43c32389.webp",
  "/manus-storage/public/off104-spandiconcime_f9bb9831.webp",
  "/manus-storage/public/off104-telescopico_95c001f7.webp",
  "/manus-storage/public/off104-trattore-grande_4c49740f.webp",
  "/manus-storage/public/off104-trattore-medio_0f36ee33.webp",
  "/manus-storage/public/off104-trattore-piccolo_4185f321.webp",
  "/manus-storage/public/off104-trincia_891f0dce.webp",

  "/manus-storage/fallinity-logo_8c31d682.png",
  "/manus-storage/fallinity-app-icon-192_3ee5c98d.png",
  "/manus-storage/fallinity-app-icon-512_27951f8d.png",
  "/manus-storage/fallinity-app-icon-maskable-512_b68425d6.png",
  "/manus-storage/fallinity-apple-touch-icon_95fb98f5.png",
  "/manus-storage/finance-manual-entry_50e37e4c.png",
  "/manus-storage/finance-ai-entry_833a1992.png",
  "/manus-storage/dati-stalla-dashboard_e7198686.jpg",
  "/manus-storage/riproduzione_e5015a4c.jpg",
  "/manus-storage/vitelli_fb9a167e.jpg",
  "/manus-storage/gruppi_81c45d0c.jpg",
  "/manus-storage/sanita_9ab86209.jpg",
  "/manus-storage/alimentazione_71b16042.jpg",
  "/manus-storage/public/async-images/Dvp9yuczS7RR9obJKbwICB/image-1.webp",
  "/manus-storage/officina-mezzi-card_2aaf0eca.jpg",
  "/manus-storage/officina-interventi-card_0cd91977.jpg",
  "/manus-storage/officina-ricambi-card_7d786495.jpg",
  "/manus-storage/feeding-ref100-razioni_4912de69.jpg",
  "/manus-storage/feeding-ref100-distribuzione_2070bdde.jpg",
  "/manus-storage/feeding-ref100-alimenti_f3e2b3c5.jpg",
  "/manus-storage/feeding-ref100-analisi_0785d3bc.jpg",
]);

const OFFLINE_HTML = `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0a0f0a"><title>Fallinity offline</title><style>body{margin:0;background:#070b07;color:#f3f5f3;font:16px system-ui;min-height:100vh;display:grid;place-items:center}.box{max-width:28rem;padding:2rem;text-align:center}h1{font-size:1.4rem}p{color:#a4aca4;line-height:1.5}button{border:0;border-radius:12px;background:#4ade80;color:#071108;font-weight:700;padding:.8rem 1.2rem}</style></head><body><main class="box"><h1>Fallinity è offline</h1><p>L'interfaccia non è ancora disponibile su questo dispositivo. Riconnettiti almeno una volta per scaricare l'ultima versione.</p><button onclick="location.reload()">Riprova</button></main></body></html>`;

function isSensitiveRequest(url) {
  // Le fatture XML archiviate e tutte le risposte autenticate non entrano mai in cache.
  return url.pathname.startsWith("/api")
    || url.pathname.startsWith("/trpc")
    || url.pathname.startsWith("/oauth")
    || url.pathname.startsWith("/api/oauth")
    || url.pathname.startsWith("/__manus__")
    || url.pathname.startsWith("/src/")
    || url.pathname.startsWith("/@")
    || url.pathname.startsWith("/node_modules/")
    || url.pathname.startsWith("/.vite/")
    || (url.pathname.startsWith("/manus-storage/") && !PUBLIC_BRAND_ASSETS.has(url.pathname))
    || url.pathname === "/sw.js";
}

function isCacheableResponse(response) {
  return response && response.ok && response.type === "basic";
}

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(APP_SHELL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith(FALLINITY_CACHE_PREFIX) && key !== SHELL_CACHE && key !== RUNTIME_CACHE)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
  if (event.data?.type === "CACHE_URLS" && Array.isArray(event.data.urls)) {
    const urls = event.data.urls
      .map((value) => {
        try { return new URL(value, self.location.origin); } catch { return null; }
      })
      .filter((url) => url && url.origin === self.location.origin && !isSensitiveRequest(url));
    event.waitUntil(caches.open(RUNTIME_CACHE).then(async (cache) => {
      await Promise.all(urls.map(async (url) => {
        try {
          const response = await fetch(url.href, { credentials: "same-origin" });
          if (isCacheableResponse(response)) await cache.put(url.href, response);
        } catch {
          // L'asset potrà essere memorizzato al prossimo caricamento online.
        }
      }));
    }));
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || isSensitiveRequest(url)) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req, { cache: "no-store" })
        .then((response) => {
          if (isCacheableResponse(response)) {
            const copy = response.clone();
            event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.put("/", copy)));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(req, { ignoreSearch: true }) || await caches.match("/");
          return cached || new Response(OFFLINE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });
        })
    );
    return;
  }

  const cacheableDestinations = new Set(["script", "style", "image", "font", "manifest"]);
  if (!cacheableDestinations.has(req.destination)) return;

  event.respondWith(caches.match(req).then((cached) => {
    const network = fetch(req).then((response) => {
      if (isCacheableResponse(response)) {
        const copy = response.clone();
        event.waitUntil(caches.open(RUNTIME_CACHE).then((cache) => cache.put(req, copy)));
      }
      return response;
    }).catch(() => cached || Response.error());
    return cached || network;
  }));
});
