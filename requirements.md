# Requisiti Fallinity

Fallinity è la PWA gestionale agricola esistente, con interfaccia italiana mobile-first, tema scuro e accenti verde/oro. I requisiti delle fasi precedenti e le verifiche storiche sono mantenuti in `todo.md`; non si ricostruiscono moduli o flussi esistenti per modifiche puntuali.

## Navigazione e accesso Super Admin

L’intestazione mantiene logo, titolo, notifiche e accesso Account. Il comando compatto **S.A.** si trova accanto alla campanella ed è visibile esclusivamente quando `access.me` conferma `isSuperAdmin`. Deve aprire `/super-admin`, la stessa gestione aziende raggiunta dal precedente comando “Aziende”. Rimane disponibile anche nella pagina Super Admin.

La precedente barra sotto l’intestazione, con “Modalità Super Admin”, nome azienda, icona e comando “Aziende”, viene rimossa integralmente. Il nuovo pulsante mantiene un nome accessibile completo, focus visibile e area touch di almeno 44×44 px. Non modifica azienda attiva, privilegi, notifiche o accesso Account.

## Vincoli da preservare

Permessi e isolamento `companyId` rimangono applicati lato server. Nessuna modifica a schema, dati aziendali, audit o flussi operativi è prevista per questa richiesta. Magazzino rimane la fonte unica dei prodotti; costi gestionali Officina/Alimentazione non duplicano scarichi o spese Finanza. API, autenticazione, foto, XML e referti privati non entrano nella cache PWA. L’aggiornamento dell’interfaccia richiede solo una nuova versione della shell pubblica.
