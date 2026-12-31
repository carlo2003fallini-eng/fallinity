# Requisiti Fallinity

Fallinity è la PWA gestionale agricola esistente, con interfaccia italiana mobile-first, tema scuro e accenti verde/oro. I requisiti delle fasi precedenti e le verifiche storiche sono mantenuti in `todo.md`; non si ricostruiscono moduli o flussi esistenti per modifiche puntuali.

## Navigazione e accesso Super Admin

L’intestazione mantiene logo, titolo, notifiche e accesso Account. Il comando compatto **S.A.** si trova accanto alla campanella ed è visibile esclusivamente quando `access.me` conferma `isSuperAdmin`. Deve aprire `/super-admin`, la stessa gestione aziende raggiunta dal precedente comando “Aziende”. Rimane disponibile anche nella pagina Super Admin.

La precedente barra sotto l’intestazione, con “Modalità Super Admin”, nome azienda, icona e comando “Aziende”, viene rimossa integralmente. Il nuovo pulsante mantiene un nome accessibile completo, focus visibile e area touch di almeno 44×44 px. Non modifica azienda attiva, privilegi, notifiche o accesso Account.

## Vincoli da preservare

Permessi e isolamento `companyId` rimangono applicati lato server. Il comando S.A. non modifica schema, dati aziendali, audit o flussi operativi. Magazzino rimane la fonte unica dei prodotti; costi gestionali Officina/Alimentazione non duplicano scarichi o spese Finanza. API, autenticazione, foto, XML e referti privati non entrano nella cache PWA. L’aggiornamento dell’interfaccia richiede solo una nuova versione della shell pubblica.

## Aziende di prova e azienda dimostrativa

La pulizia autorizzata riguarda esclusivamente l’elenco verificato delle 106 aziende di prova generate dal wizard. Eliminazione logica con storico preservato; restano Azienda Agricola Fallinity, Azienda Test 1 e Azienda Test 2. Solo Azienda Test 1 ospita una simulazione di azienda da latte per presentazioni. I 50 capi in mungitura producono in media 30 L al giorno ciascuno, con asciutte e rimonta interna distinte. Alimentazione secca, sincronizzazione dei calori, due trattori, fienagione, minima lavorazione, semina erbai e contabilità gestionale fittizia 2023–2026. Non generare fatture elettroniche o modificare i profili fiscali. Il test automatico del wizard non deve ricreare aziende nell’ambiente condiviso.

## Immagini dei mezzi in Officina

Le quindici illustrazioni fornite restano le immagini predefinite delle tipologie corrispondenti. Quando il singolo attrezzo è diverso dalla macchina di riferimento della famiglia, mostrare un’illustrazione specifica nello stesso stile, con il mezzo completo e riconoscibile. Elenco mezzi, dettaglio e Menù operatore devono essere coerenti. La foto personale del singolo mezzo prevale sempre quando disponibile. La rimozione di una foto ripristina l’illustrazione senza creare un nuovo allegato. Nomi, categorie e funzioni del catalogo restano quelli aziendali.

In Officina, la copertina del Menù operatore deve rappresentare il prelievo di un ricambio, distinguendosi dalle scorte a scaffale e dalla manutenzione. Mantenere lo stile fotografico scuro, le icone e i testi dell’interfaccia.

## Icone per rimorchi e attrezzature agricole

In Officina e Menù operatore, distinguere a colpo d’occhio i rimorchi di trasporto dalle attrezzature agricole con due simboli dedicati, anche per i mezzi già registrati. Non coprire le foto personali né sostituire le illustrazioni già riconosciute. Evitare il simbolo del trattore come ripiego per questi due gruppi.

## Accessi rapidi personali nella pagina Azienda

Le quattro aree riordinabili restano invariate. Sotto, una griglia compatta ospita Alimentazione come prima scorciatoia fissa e fino a cinque collegamenti diretti alle sottosezioni operative di Azienda più usate dall’utente nell’azienda attiva. Contano le aperture da qualunque percorso, non solo i tocchi sui tasti rapidi. Le posizioni senza storico sono riempite con suggerimenti utili, senza duplicati e sempre nel rispetto degli accessi. Non ripristinare precedenti elementi grafici presenti nello screenshot. La classifica personale si sincronizza tra dispositivi.

## Reparti del mezzo nel Menù operatore

Dopo la scelta del mezzo, proporre solo reparti che contengono almeno un ricambio disponibile pertinente al mezzo. Rispettare le compatibilità registrate sui ricambi e mantenere i materiali comuni; in mancanza di abbinamenti espliciti, distinguere reparti e impieghi specifici da quelli generali. Non confondere mezzi dello stesso marchio o della stessa categoria. Mantenere la selezione coerente anche per famiglie, sottocategorie, articoli, scansione e carrello. Al cambio mezzo azzerare il percorso precedente senza trasferire ricambi non pertinenti o scartare il carrello senza avviso. Indicare quando non ci sono ricambi disponibili senza riproporre tutto il magazzino.
