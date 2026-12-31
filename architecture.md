# Architettura Fallinity

## Struttura esistente

Applicazione React 19 e TypeScript con Tailwind 4, routing Wouter e query tRPC 11. Il server Express 4 in `server/_core/index.ts` serve Vite in sviluppo e i file compilati in produzione. Il progetto usa Drizzle e MySQL/TiDB, con domini separati per Finanza, Stalla, Magazzino, Officina, Alimentazione e Accessi.

Il server di sviluppo gestito esegue `pnpm dev` nella directory del progetto sulla porta configurata 3000. Le dipendenze e il repository originali vengono preservati. `client/public/manus-routes.json` descrive le rotte già presenti senza sostituire il router.

## Layout e stile

Il layout condiviso `client/src/components/DashboardLayout.tsx` riutilizza `FallinityHeader` e `FallinityBottomNavigation`. Mantiene estetica scura premium, marchio esistente, accenti verdi per le funzioni aziendali e oro per il comando Super Admin. Le schermate operative rimangono mobile-first, con navigazione inferiore e spazi touch accessibili.

Il comando S.A. appartiene allo slot azioni dell’header, accanto alle notifiche. La visibilità dipende esclusivamente dal risultato esistente `access.me.isSuperAdmin`, non da nome o ruolo locale dell’utente. Il clic usa la navigazione esistente verso `/super-admin`. La barra Super Admin sotto l’header e la sua query del nome azienda, non più utilizzata dal layout, vengono rimosse. Nessun cambiamento ai controlli server.

## Dati e PWA

Il database gestito è condiviso: le verifiche di questa modifica non scrivono dati operativi. I test renderizzano il layout con le dipendenze esterne simulate e verificano ruoli e stati di caricamento. La PWA mantiene una whitelist di soli asset pubblici e una shell versionata; i contenuti aziendali restano network-only.

## Isolamento dei dati dimostrativi

Nessun seed a ogni avvio, nessuna rotta pubblica di caricamento. La demo è un inserimento una tantum nelle tabelle operative di Azienda Test 1, tracciato in audit. Le prove di scrittura usano `manus-webdev-test run -- pnpm test` con database TiDB effimero. Il test del wizard che crea aziende viene eseguito solo in tale ambiente locale isolato, mai sul database condiviso.

## Immagini di Officina

Un risolutore lato client associa nome, categoria e modello alle immagini pubbliche ritagliate dal riferimento. Le schede e il selettore usano lo stesso componente, con ripiego in caso di errore. La presentazione non scrive nel campo foto. Il catalogo operatore espone già le foto ed è aggiornato dopo le modifiche ai mezzi. Solo i percorsi pubblici espliciti delle illustrazioni sono ammessi nella cache PWA, mai gli upload degli utenti.
