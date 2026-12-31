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

Il tipo visivo del mezzo determina anche l’icona di famiglia. Due pittogrammi vettoriali locali nello stile delle icone dell’app affiancano il nome e fungono da ripiego in mancanza di immagini. La regola è calcolata in lettura sul client e non modifica le categorie aziendali, le foto o il catalogo server.

## Accessi rapidi Azienda

Il catalogo condiviso comprende solo sottosezioni operative con rotta stabile, mai URL liberi, parametri o identificativi dei singoli record. A ogni ingresso si incrementa un contatore aggregato per azienda, utente e sottosezione. Si ordina per frequenza, poi ultima apertura e ordine iniziale stabile. Tabella additiva isolata dall’ordine manuale delle quattro aree; API protette che ricavano l’attore dalla sessione e filtrano i moduli. Nessun registro dettagliato di navigazione. Client non bloccante, chiavi di cache distinte per utente e azienda; le API non entrano nella cache PWA.

### Immagini specifiche del Menù operatore

I nomi tecnici hanno priorità sulle categorie generiche: per esempio erpice a dischi e coltivatore non usano più l’aratro, e il rullo non eredita la seminatrice. Le miniature nuove riprendono lo stile da catalogo delle quindici originali. La copertina della funzione operatore è invece fotografica come le altre di Officina, con il prelievo ben visibile nella parte inferiore. Le immagini sono pubbliche e la lista di cache resta esplicita; nessuna modifica a dati dei mezzi, allegati o permessi.

## Ambito dei ricambi in Officina

Il catalogo operatore deriva la pertinenza dai prodotti e dai mezzi attivi della stessa azienda, senza duplicare scorte o scrivere associazioni. La compatibilità esplicita (codice, nome, modello, marca o categoria) precede le indicazioni generiche di reparto e impiego. Il server trasmette i riferimenti ai mezzi, non la nota libera. La gerarchia si costruisce dagli articoli ammessi al momento della scelta, con la stessa funzione usata per l’indice generale. Le associazioni guidano il prelievo ma non certificano l’idoneità tecnica dei ricambi. La conferma ricontrolla il mezzo e i prodotti della sessione in transazione. Nessuna migrazione; cache PWA delle sole risorse pubbliche.
