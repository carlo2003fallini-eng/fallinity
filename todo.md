
## Fase 92 — Gestione Gruppi Avanzata
- [x] Analizzare dominio esistente, schema, UX mobile e vincoli multi-azienda
- [x] Estendere in modo additivo il modello per gruppi manuali/automatici e appartenenze personalizzate sovrapposte
- [x] Rendere atomici, idempotenti e auditabili gli spostamenti nei gruppi esclusivi, con controlli capacità e archiviazione sicura
- [x] Separare dashboard, dettaglio routato e azioni contestuali, preservando la griglia mobile a due colonne
- [x] Implementare il wizard a tre passi per aggiungere animali da origini multiple, inclusi senza gruppo, anteprima fattori e riepilogo
- [x] Aggiungere gruppi automatici configurabili (alta produzione/post-parto), calcolati server-side e non modificabili manualmente
- [x] Creare la demo Stalla isolata, persistita solo nella sessione, senza chiamate di scrittura al database
- [x] Applicare migrazione additiva, scrivere regressioni complete e verificare mobile, test, TypeScript, build e PWA
- [x] Salvare il checkpoint della gestione Gruppi avanzata

## Fase 93 — Registrazione animali M0156–M0163
- [x] Inserire i 7 animali nell’azienda attiva, gruppo Primo, con matricola, nome e data di nascita
- [x] Verificare assenza duplicati e isolamento multi-azienda
- [x] Verificare i 7 animali tramite il servizio reale usato da trpc.stalla.animali.list

## Fase 94 — Menù operatore Officina F-006 reale
- [x] Analizzare e riusare anagrafiche reali di mezzi, ricambi e interventi
- [x] Aggiungere classificazione condivisa nel Magazzino: reparto, famiglia e sottocategoria letti dal Menù operatore
- [x] Implementare query server-side del menù con sole giacenze disponibili e isolamento aziendale
- [x] Implementare carrello operatore e conferma atomica con controllo giacenze, idempotenza stabile per retry/doppio tap e storico
- [x] Collegare ogni prelievo a mezzo, intervento, prodotto Magazzino, operatore e costo senza creare doppie spese Finanza
- [x] Integrare il Menù operatore nella sezione Officina esistente, con UX touch mobile e stile Fallinity
- [x] Scrivere test catalogo e integrazione per scarico, rollback, storico, isolamento e doppio submit; verificare test completi, TypeScript, build e resa mobile

## Fase 95 — Scanner barcode/QR Menù operatore
- [x] Integrare la fotocamera del dispositivo con rilevamento barcode e QR nativo
- [x] Aggiungere ricerca manuale fallback e messaggi per permessi/fotocamera non disponibili
- [x] Collegare il codice rilevato alla selezione del ricambio reale del Magazzino senza modificare dati
- [x] Scrivere test di normalizzazione/matching e verificare test completi, TypeScript, build e resa mobile

## Fase 96 — Revisione grafica e organizzativa Officina
- [x] Hub a quattro card fotografiche 2×2 nello stile Azienda e situazione compatta sotto gli accessi
- [x] Quattro pagine dedicate con Indietro, percorso e Azienda attiva nella barra inferiore
- [x] Operatore compatto con schede basse, mezzo sempre visibile, carrello fisso verde e scanner preservato
- [x] Mezzi a due colonne, foto illustrative dichiarate e dettaglio completo preservato
- [x] Interventi con filtri responsive mezzo/stato/priorità/tipo/periodo e dettaglio materiali prelevati
- [x] Ricambi collegati al Magazzino condiviso per elenco, creazione, aggiornamenti e KPI coerenti
- [x] Controlli server per lettura/scrittura e dati economici riservati; prelievi e completamento senza doppio costo/spesa
- [x] Migrazione solo additiva per metadati ricambi condivisi, nessuna modifica delle giacenze reali
- [x] Test isolati su carrello, giacenze, storico, costi, permessi, filtri; 489/489 test Vitest, TypeScript, build, service worker e diff validi
- [x] Verifica UI a 360/390/430 px: 30 controlli, nessun overflow, scanner/manuale, carrello tra reparti, conferma solo su tenant temporaneo, storico e permessi server 403
- [x] Salvare checkpoint finale

Verifiche eseguite esclusivamente su tenant temporanei con pulizia finale. Nessun mezzo, intervento, ricambio o movimento reale è stato cancellato o modificato per i test. Il prelievo attribuisce subito il costo al mezzo; il completamento conserva i materiali già usati e aggiunge soltanto nuovi materiali e manodopera. Nessuna nuova spesa Finanza viene generata per i materiali già acquistati. I costi sono rimossi dalle risposte tRPC per gli utenti senza autorizzazione economica.

## Fase 97 — Foto mezzi dal dispositivo
- [x] Caricamento da galleria/fotocamera con anteprima locale, ottimizzazione e salvataggio esplicito
- [x] Upload tRPC protetto con controllo formato/dimensione, decodifica reale, rimozione metadati e storage aziendale
- [x] Foto direttamente nel dettaglio e nell’elenco; ingrandimento, sostituzione/rimozione confermate e fallback immagini esistenti
- [x] Conservazione dei dati tecnici, audit e permessi; nessuna foto utente nella cache PWA
- [x] 90 regressioni server sulle foto; verifica UI mobile con upload storage reale, preview senza salvataggio, zoom, rimozione confermata, nuovo mezzo, reload e viewer 403 su tenant temporaneo poi eliminato
- [x] Suite completa 579/579 Vitest, TypeScript, build e service worker validi; nessuna migrazione necessaria, foto nel campo esistente con soli riferimenti storage
- [x] Salvare checkpoint finale foto mezzi

Foto principale caricabile da galleria o fotocamera nel dettaglio e nei moduli di creazione/modifica. JPG/PNG/WebP fino a 20 MB sul dispositivo, ottimizzati localmente e nuovamente sul server a JPEG massimo 1600 px; EXIF/GPS/ICC rimossi. Solo la conferma associa la foto al mezzo. I riferimenti storage sono isolati per azienda, le operazioni sono protette dai permessi Officina e la cache PWA non conserva le foto utente. Le prove UI hanno verificato 12 scenari/layout a 360/390/430 px senza modificare mezzi reali. La fotocamera fisica del telefono non è disponibile nel browser di test; il comando capture è presente e il caricamento file/storage è stato verificato realmente.

## Fase 98 — Importa da fattura: demo integrata e motore condiviso
Questa fase realizza la demo funzionante richiesta al punto 21 prima dell’attivazione sui dati reali. Riutilizza il parser XML FatturaPA e i contratti dell’anagrafica Magazzino; nessun endpoint di scrittura per carichi reali viene attivato. La connessione SdI autorizzata, il carico automatico in produzione e il metodo definitivo di valorizzazione restano fasi future esplicite del documento.
- [x] Analizzare parser, registrazione fatture, inventario, Officina, audit e permessi esistenti
- [x] Motore condiviso: identità fornitore/codici multipli, riconoscimento prudente, classificazioni e conversioni confermate
- [x] Lettura strutturata XML con codici aggiuntivi, sconti/maggiorazioni e DDT; IA solo suggerimenti con verifica umana
- [x] Demo mobile Importa da fattura con lettura multipla, revisione, creazione/associazione, esclusioni e riepilogo di conferma
- [x] Inventario iniziale con quantità fisica obbligatoria e rettifica, ricezioni parziali/residue, collegamento DDT/carichi senza doppio carico
- [x] Unica anagrafica demo per importazione e Officina, prelievo Fendt 822 con costo storico, spesa fattura registrata una sola volta e pagamento distinto
- [x] Storico associazioni/conversioni/prezzi/carichi, correzioni alias versionate, stati pendenti/completati e resi fisici espliciti senza cancellare lo storico
- [x] Accesso Magazzino e scheda fattura; demo isolata per sessione/utente/azienda e permessi anche lato server per lettura XML/IA
- [x] 64 regressioni nuove; suite completa 643/643 Vitest, TypeScript, build, PWA e diff validi; 20 verifiche UI a 360/390/430 px senza overflow, errori browser o API operative di scrittura
- [x] Salvare checkpoint finale demo integrata

Nove preset XML FatturaPA ordinari simulati e scaricabili, importazione manuale multipla solo con consenso all’uso di dati simulati. Prova IA reale su cinque righe: gpt-6-luna restituisce identificativi/classificazioni validati; nessuna quantità, spesa o associazione viene applicata dall’IA. Il confronto tra prezzo netto e ultimo acquisto evidenzia le variazioni senza rivalutare materiali già usati o giacenze. Scenari UI verificati: lettura senza carico, conferma esplicita, 10 filtri × 40 € → stock 9 dopo un prelievo, costo mezzo 40 €, spese 400 € invariate, pagamento distinto, duplicato che riapre la revisione senza ricaricare, memoria alias, inventario 20 storici → 7 fisici, ricezione 6+4, tre materiali senza manodopera/trasporto, 2 confezioni × 10 pezzi, DDT precedente collegato senza secondo carico, file multipli, reload e utenti viewer/operatore separati con costi riservati e 403 server. Fixture temporanee e token rimossi dopo la verifica; anagrafica e giacenze operative esistenti non modificate.

## Fase 99 — Alimentazione reale, integrata e persistente
Perimetro: documento completo del 20 novembre 2026. Nessuna demo o seconda app; nessun dato dimostrativo nel tenant operativo. Prodotti, gruppi, animali e fatture restano fonti uniche. Esempi nutrizionali esclusivamente nei test, non razioni approvate per animali reali.
- [x] Analizzare fonti esistenti e introdurre solo le entità operative mancanti, con migrazione additiva verificata
- [x] Hub Alimentazione con esattamente quattro card fotografiche 2×2 e riepilogo calcolato
- [x] Ricette per gruppi Stalla reali: versioni, attivazione/programmazione, ingredienti Magazzino, quantità capo/gruppo/carro e valori mancanti espliciti
- [x] Carico guidato con draft persistente, quantità effettive, avanzo precedente, riuso compatibile nella stessa versione/gruppo e conferma idempotente atomica
- [x] Distribuzione completa/parziale e multigruppo autorizzata senza secondo scarico, rettifica compensativa pre-distribuzione e storico immutabile
- [x] Contenitori e preferenze per operatore/gruppo/azienda con riconferma quantità; frequenze manuali/osservate e autonomia aziendale
- [x] Alimenti dalla fonte Magazzino, costi unitari/medi ponderati e acquisti collegati alle fatture esistenti senza doppie spese
- [x] NIR manuale/foto/PDF/IA verificabile, unità e basi corrette, analisi attive/versioni/documenti originali privati
- [x] Confronto verticale due prodotti, barre nutrizionali, tabella nutrienti/prezzo equivalente, IA contestuale e confronti salvati/versionati; salvataggio dopo Intelligence
- [x] Analisi verticale filtrata: consumi/costi/avanzi/ingestione stimata/FE/ECM/IOFC e grafici storici, pertinenti ai gruppi e senza dati inventati
- [x] Fonte persistente Dati stalla per rilevazioni reali quando mancano registrazioni storiche; collegamento latte/fatture/IOFC e Finanza analitica senza spese aggiuntive
- [x] Permessi server, isolamento multi-azienda, conferme esplicite, costi riservati, proxy NIR privato e PWA network-only per dati e documenti
- [x] Dodici scenari di accettazione sul DB/API reali: suite globale finale 766/766, 22/22 test UI operatore separati, TypeScript/build/SW/diff validi; 25 controlli browser a 360/390/430 px senza errori o overflow
- [x] Riepilogo consegna in docs/alimentazione-fase99-consegna.md con funzionalità, fonti, migrazione, limiti/configurazioni esterne e test
- [x] Salvare checkpoint finale della sezione reale verificata

Bilance del carro e strumenti NIR diretti: predisposizione soltanto, nessuna compatibilità dichiarata senza protocollo/documentazione verificati. Nessuna modifica automatica di una ricetta da parte dell’IA; raccomandazioni da validare con allevatore/alimentarista. Offline: bozze esplicite ove disponibili; nessuna conferma finale di scarico prima della risposta server.

Prova IA reale superata su PDF sintetico privato: gpt-6.1-sol estrae SS/umidità/PG/NDF/amido nelle basi corrette e lascia gli altri valori mancanti; Intelligence restituisce fonti e limiti senza scritture operative. Le prove hanno usato solo tenant UUID temporanei eliminati dopo l’esecuzione, anche per i test acquisti/DDT/costo medio/concorrenza. Nessuna ricetta o analisi di prova è stata inserita nell’azienda agricola reale. La lettura corrente FOR UPDATE protegge i retry concorrenti; gli errori operativi definitivi sono distinguibili dagli esiti incerti. La fonte del latte include rilevazioni reali e prezzi documentati, non stime di produzione dagli animali attuali.

Limiti e completamenti espliciti: rettifica guidata dopo distribuzione non attivata (richiede correzione fisica documentata in Magazzino); riuso automatico non consentito tra gruppi/ricette differenti o per carro interamente da avanzo; giacenze per singolo lotto e ripartizioni complesse fra più DDT non inventate; frequenza minima 0,1 esecuzioni/giorno; giornate analytics UTC dichiarate; tentativi finali congelati non recuperati automaticamente dopo reload. Configurazioni/hardware esterni da verificare. Tutti i dettagli e le cautele sono riportati nel documento di consegna.

## Fase 100 — Sfondi Alimentazione dal riferimento utente
- [x] Ricavare quattro sfondi dal riferimento 1000170467.png, rimuovendo soltanto UI/scritte incorporate e preservando scene/composizione
- [x] Rendere gli sfondi leggermente più scuri, ottimizzarli e caricarli nello storage WebDev
- [x] Sostituire solo le quattro immagini dell’hub; preservare dimensioni, testi, icone, percorsi, riepilogo e logica
- [x] Aggiornare la versione PWA e la whitelist con solo i nuovi sfondi pubblici
- [x] Regressioni mirate, suite completa, TypeScript/build/SW/diff e verifica mobile
- [x] Salvare checkpoint finale
Nota: il messaggio termina con «e anche», senza specificare ulteriori modifiche. Non vengono dedotti cambi di nome, icone o funzioni.

Verifiche Fase 100: 19/19 test mirati sfondi/PWA; suite globale, TypeScript, build, service worker e diff validi. Screenshot mobile a 360/390 px: quattro scene coerenti col riferimento, overlay leggibile, titoli/icone/dimensioni/rotte e riepilogo preservati. Sfondi privi di UI incorporata, ottimizzati a 1100 px, luminosità ridotta del 12%. Nessuna modifica a dati aziendali, database o procedure operative.

## Fase 101 — Rinomina Alimentazione: Menù operatore
- [x] Sostituire “Distribuzione e consumi” con “Menù operatore” nella scheda e nei titoli della pagina, inclusi gli stati caricamento/errore/accesso
- [x] Conservare percorso, immagini, dimensioni, permessi e funzioni; aggiornare PWA e regressioni, verificare test/build e mobile
Verifiche concluse: 759 test globali superati (12 integrazioni opzionali non riattivate), 22 test UI operatore superati, TypeScript/build/SW/diff validi; scheda e pagina verificate a 390 px. Nessuna modifica a dati, database o operazioni di distribuzione.

## Fase 102 — Super Admin compatto nell’intestazione
- [x] Verificare repository ripristinato al checkpoint Fase 101 e avviare l’anteprima nel nuovo sistema gestito; preservare file, dati e identità
- [x] Analizzare header, barra esistente, permessi e navigazione; registrare requisiti e architettura
- [x] Rimuovere integralmente la barra Super Admin sotto l’header e la query azienda usata solo dalla barra
- [x] Inserire S.A. accanto alla campanella, solo per Super Admin, con identica destinazione /super-admin e accessibilità touch/tastiera
- [x] Aggiornare versione shell PWA senza cacheare contenuti sensibili
- [x] Verificare regressioni ruoli/layout, suite, TypeScript, build, service worker, diff e resa mobile; nessuna modifica a dati/schema/API
- [x] Preparare versione verificata per checkpoint e mirror GitHub già autorizzato

Verifiche Fase 102: 6 regressioni sul rendering reale del layout per super admin, amministratore aziendale, dipendente, accessi in caricamento/mancanti e pagina /super-admin; 765 test globali superati, 12 integrazioni opzionali non attivate. TypeScript, build, sintassi SW e diff validi. Screenshot autenticati Officina a 360/390 px, Alimentazione a 390 px e Super Admin a 360 px: S.A. accanto alla campanella, barra precedente assente, contenuto e navigazione preservati. Il gestore del pulsante mantiene esattamente navigate('/super-admin'); il clic end-to-end nella sessione browser interattiva non è stato verificato perché tale sessione non era autenticata. Nessuna credenziale richiesta, nessuna modifica ad aziende o permessi.

Adeguamento infrastrutturale della migrazione: server pnpm dev gestito sulla porta 3000, manifest delle 59 rotte esistenti e configurazione branding con copia invariata dell’icona ufficiale. Anteprima e manifest rispondono HTTP 200. Framework, dipendenze, repository e storico preservati.

## Fase 103 — Pulizia aziende di prova e demo Azienda Test 1
- [x] Inventario nominativo e conferma esplicita delle 106 aziende; protezione di Azienda Agricola Fallinity, Azienda Test 1 e Azienda Test 2.
- [x] Consentire il test che crea aziende dal wizard solo nel database isolato e provarlo.
- [x] Simulare eliminazione logica e caricamento demo su schema isolato; verificare audit, ripetibilità e riconciliazioni.
- [x] Applicare solo alle aziende confermate, verificare elenco Super Admin e dati demo attraverso i servizi esistenti.

Verifica: su TiDB effimero il rollback ha ripristinato lo stato iniziale; l’importazione completa ha superato i controlli e la ripetizione non ha scritto dati. Sul database condiviso, unica transazione confermata e riletta: 106 eliminazioni logiche con audit, tre aziende presenti in entrambi gli elenchi. Profili, appartenenze e selezione aziendale preservati. Verificati con i servizi dell’app la mandria, il latte, le razioni di dicembre, la cassa e i 48 mesi di Finanza. Riscontrati anche macchine, terreni, interventi, magazzino e registrazioni riproduttive. Test isolati: 28 fiscali superati, suite generale 765 superati e 12 opzionali saltati. TypeScript, build, sintassi SW e diff validi. Nessun caricamento automatico all’avvio.

## Fase 104 — Immagini predefinite dei mezzi
- [x] Ricavare e controllare i 15 soggetti originali senza etichette, salvare gli asset pubblici ottimizzati.
- [x] UI: integrare categoria, mezzo e selezione operatore, elenco e dettaglio Officina. Verificare la precedenza delle foto personali e il ripiego in caso di errore.
- [x] Confermare contratti server e permessi invariati, nessuna migrazione né aggiornamento dei dati o delle foto salvate.
- [x] Aggiornare cache PWA e verificare esclusione upload, test mirati, suite isolata, TypeScript, build, SW, diff e controlli mobile.
- [x] Preparare il checkpoint dopo le verifiche.

Verifiche: 15 WebP pubblici corrispondenti ai ritagli del riferimento, verificati via HTTP. Illustrazioni per categoria condivise tra scheda e operatore, foto personale prioritaria e ripiego in caso di errore. Le famiglie di attrezzature non presenti nel riferimento usano l’illustrazione della categoria quando riconosciuta o il simbolo neutro. Nessun cambiamento al database. 140 test mirati, 794 superati nella suite isolata e 12 opzionali saltati. Verificati TypeScript, build, sintassi SW, diff e 123 controlli mobile su frontend reale con API simulate a 360 e 390 px.

## Fase 105 — Simboli per rimorchi e attrezzature
- [x] Regola comune, simboli in Officina e Menù operatore, conservazione delle foto e delle illustrazioni.
- [x] Contratti, permessi, schema e dati dei mezzi invariati; cache PWA aggiornata.
- [x] Regressioni mirate, suite isolata, TypeScript, build, SW, diff, verifiche mobile e preparazione del checkpoint.

Verifiche: 23 regressioni per i pittogrammi e 404 controlli browser a 360 e 390 px con dati simulati, inclusi dettaglio, foto, zoom, scelta categoria, mezzo e riepilogo operatore. Il simbolo della categoria generica non eredita l'immagine di un singolo mezzo.

## Fase 106 — Accessi rapidi personali di Azienda
- [x] UI compatta: Alimentazione fissa e cinque scorciatoie personali autorizzate, accesso diretto e griglia principale invariata.
- [x] Catalogo, conteggio delle aperture e ordinamento; isolamento utenti e aziende, permessi, sincronizzazione. Migrazione solo additiva collaudata su TiDB isolato, senza riscrivere le preferenze precedenti.
- [x] Controlli mobile e funzionali, PWA, suite isolata, TypeScript, build, SW, diff e preparazione checkpoint insieme alla Fase 105.

Verifiche: 44 controlli della build con API simulate a 360×780 e 390×844, tasti alti almeno 48 px, ultima riga raggiungibile anche prima di scorrere. Verificati accesso normale e diretto, ricarica, frequenza, cambio utente e azienda, moduli limitati e ripiego in caso di errore. Suite generale su schema isolato: 834 superati; dei 35 esclusi, 23 integrazioni F106 eseguite e superate separatamente su TiDB vuoto (incluse 24 aperture concorrenti), 12 integrazioni facoltative Alimentazione non attivate. TypeScript, build, sintassi SW e diff validi. Sul DB condiviso, storico legacy non allineato al journal: applicato esclusivamente il CREATE TABLE IF NOT EXISTS di 0008, verificati colonne e vincolo univoco, zero righe di prova.

## Fase 107 — Immagini Officina / Menù operatore
- [x] Copertina del prelievo con filtro in basso a destra e 13 nuove illustrazioni tecniche. Verificati i 14 WebP pubblici. Conservati i 15 originali, le altre tre copertine e i pittogrammi.
- [x] Corrispondenza nel selettore, nell’elenco e nel dettaglio, precedenza della foto personale e ripiego sull’icona per l’erpice rotante. Cache PWA aggiornata solo per gli indirizzi pubblici previsti. Nessuna modifica ad API, dati aziendali, foto personali o schema.
- [x] Test mirati, suite isolata, TypeScript, build, SW, diff e collaudo visivo per il checkpoint.

Verifiche: 198 test mirati superati; suite generale isolata con 869 superati e 35 facoltativi non eseguiti. Build di produzione provata in Chromium a 360×780 e 390×844 con API simulate: 767 controlli superati, 20 mezzi con 20 immagini distinte, confronto elenco/operatore, dettaglio dell’erpice e foto personale simulata. TypeScript, build, sintassi SW e diff validi.

## Fase 108 — Reparti per mezzo in Officina
- [x] Catalogo filtrato per compatibilità e disponibilità del singolo mezzo. Campo Compatibilità già esistente, senza modificare anagrafiche o schema.
- [x] Percorso operatore, stato vuoto, cambio mezzo con conferma del carrello, scanner e verifica prima dello scarico; cache PWA aggiornata.
- [x] Verifiche con parco e ricambi simulati, prove isolate, mobile, TypeScript, build, SW e diff per il checkpoint.

131 test mirati superati; suite generale isolata: 895 superati e 35 facoltativi non eseguiti. Verificati rifiuto senza movimenti, giacenze invariate e conferma idempotente sul mezzo corretto. Catalogo simulato con 20 mezzi e 10 ricambi, 319 controlli in Chromium a 360 e 390 px, inclusi stato vuoto e codice manuale nello scanner; prova aggiuntiva con carrello misto, annullamento e trasferimento dei soli materiali pertinenti. Nessun prelievo su dati reali. La compatibilità gestionale dipende dalla classificazione dei ricambi e non sostituisce la verifica tecnica.
