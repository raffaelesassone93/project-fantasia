# Project Fantàsia — sito web standalone

Il gioco completo (online con codice stanza, contro il computer, sullo
stesso schermo, cinematic e tutorial con voci) come sito web indipendente,
fuori da Muse, con il suo indirizzo. Il gioco è la pagina stessa, non sta
dentro un'altra pagina: per questo **schermo intero vero** e **Installa app**
in Chrome funzionano.

Versione del gioco inclusa: quella attuale dello spazio
`project-fantasia-online` (voce Jaina con paura e aggressività, pulsante
schermo intero, Bestia rituale corretta, manifesto PWA).

Aggiornamento 25 dicembre 2026, ore 22:53 CET — build più recente dello
spazio: partita centrata a tutta finestra senza scroll di pagina (scacchiera
e pannello laterale interi, su PC e mobile), menù principale alleggerito
(particelle dimezzate, niente blur dietro ai pulsanti, entrate più rapide)
e campo di battaglia rifatto in stile gotico (rosone-portale col Cristallo,
archi a sesto acuto, guglie, stendardi, caselle in marmo ametista e
ossidiana con intarsi d'oro). Regole, online, IA e voci invariati; il
motore di gioco (`server/engine.ts`) non è cambiato rispetto alla
versione precedente, quindi `server/engine.mjs` è invariato.

Aggiornamento 25 dicembre 2026, ore 23:24 CET — build più recente dello
spazio: partita mobile bilanciata (griglia dimensionata sull'altezza
dello schermo, menu delle azioni con circa la stessa altezza, comandi
principali sempre visibili in fondo, badge dei punti vita più piccoli e
leggibili dentro le caselle, nebbia che non sbianca più le pedine,
artwork precaricati dal menù). Regole, online, IA e voci invariati; il
motore di gioco (`server/engine.ts`) è identico alla versione
precedente, quindi `server/engine.mjs`, `server.mjs` e `render.yaml`
sono invariati.

Aggiornamento 25 dicembre 2026, ore 23:33 CET — build più recente dello
spazio: badge dei punti vita rifatti (niente più rotella bianca
illeggibile: targhette piccole e scure con bordo oro e numero chiaro in
grassetto ben leggibile, ancorate all'angolo in basso a destra della
casella senza coprire la pedina; a metà vita o meno diventano bordeaux
con bordo rosso). Colori forzati, così nessun tema automatico del
browser può sbiancarli. Regole, online, IA e voci invariati; il motore
di gioco (`server/engine.ts`) è identico alla versione precedente,
quindi `server/engine.mjs`, `server.mjs` e `render.yaml` sono invariati.

## Perché Render (e non Vercel / Netlify)

Le stanze online hanno bisogno di un server che resti acceso e ricordi le
partite in corso mentre i due giocatori giocano. Vercel e Netlify (piano
gratuito) eseguono solo funzioni senza memoria tra una chiamata e l'altra:
le stanze sparirebbero a ogni richiesta. Render, piano gratuito, dà un
vero servizio web Node.js sempre attivo: un solo processo tiene sia i file
del gioco sia le stanze in memoria. Per questo il deploy è un solo
servizio, senza database e senza costi.

## Cosa c'è in questa cartella

| File / cartella | Cosa è |
|---|---|
| `public/` | Il gioco compilato (HTML, JS, CSS, artwork, voci mp3, manifest PWA). Copia della build attuale dello spazio Muse, non modificata. |
| `server.mjs` | Il server standalone (Node.js, zero dipendenze): serve `public/` e implementa `POST /actions` con lo stesso protocollo del client (`createRoom`, `joinRoom`, `getRoom`, `applyAction`). Le stanze vivono in memoria e scadono dopo 24 ore. |
| `server/engine.mjs` | Il motore di gioco (regole, dadi, abilità), compilato dal `server/src/engine.ts` originale, che è TypeScript puro senza dipendenze. |
| `server/engine.ts` | Copia sorgente del motore, per riferimento e per ricompilazioni future. |
| `render.yaml` | Blueprint Render: crea il servizio web gratuito in automatico. |
| `Dockerfile` | Alternativa: immagine container (Fly.io o qualsiasi host di container). |
| `package.json` | Solo lo script `npm start` → `node server.mjs`. Nessuna dipendenza da installare. |

## Deploy su Render (gratuito) — passi

Serve da parte di Raffo (non si può fare al posto suo):

1. **Account GitHub** (gratuito, se non ce l'ha): https://github.com/signup
   con la sua email. Serve per dare a Render il codice da pubblicare.
2. **Mettere questa cartella su GitHub**: crea un repository (es. `project-fantasia`),
   carica tutto il contenuto di `project-fantasia-website/` (tranne
   `node_modules`, che non c'è). Da terminale, dentro la cartella:
   `git init && git add . && git commit -m "Project Fantàsia website"`,
   poi collega il repo remoto che GitHub mostra dopo la creazione e fai push.
3. **Account Render** (gratuito): https://render.com — iscrizione con
   GitHub (consigliata: così collega subito i repo) o con email.
4. **Deploy**: su Render → **New → Blueprint** → collega il repository
   `project-fantasia` → Render legge `render.yaml` e crea il servizio
   `project-fantasia` (piano free). Attendi 2-5 minuti la prima build.
5. **Indirizzo**: il sito sarà su `https://project-fantasia.onrender.com`
   (o simile, con suffisso a scelta). Aprilo, gioca, e condividi quel link
   con gli amici al posto del link muse.ai.
6. **Dominio personalizzato (facoltativo)**: su Render → Settings →
   Custom Domain, se un giorno vuole un indirizzo suo (serve comprare il
   dominio altrove, ~10 €/anno).

Nessun pagamento: piano Render free, nessuna carta richiesta per il web
service gratuito. Non serve account Vercel, Netlify o altro.

## Verifiche fatte qui (25 dicembre 2026, in locale)

Server avviato con `node server.mjs` e testato via HTTP con lo stesso
protocollo del client (`POST /actions {action, args, actionCallId}`):

- ✅ `GET /` → 200, pagina del gioco
- ✅ `GET /assets/manifest-*.webmanifest` → 200, `application/manifest+json`,
  `display: fullscreen`, icone del Cristallo 192/512/maskable presenti
- ✅ JS, CSS, artwork webp e voci mp3 serviti (200, MIME corretti)
- ✅ `createRoom` → codice a 5 caratteri, host Oscuri con token
- ✅ `joinRoom` → guest Bestie, nome registrato
- ✅ `getRoom` (il polling del client, ogni ~2 s) → vede entrambi i giocatori
- ✅ Dado iniziale: il guest è bloccato, l'host lo tira, fase `setup-mirror`
- ✅ `Specchio del Caos` scelto dal giocatore Bestie → fase `move`
- ✅ Mossa legale (pedone Oscuri avanti di 2) accettata, pedone spostato,
  versione incrementata; mossa illegale rifiutata dal motore
- ✅ Versione vecchia rifiutata ("La partita è andata avanti")
- ✅ Stanza inesistente → errore pulito; azione sconosciuta → HTTP 400

## Cosa resta da verificare sul sito deployato (serve un browser vero)

- Clic sul pulsante **Schermo intero** nel gioco e **F11** (su Render il
  gioco è la pagina principale, quindi il fullscreen vero non è più
  bloccato dall'iframe di muse.ai).
- **Installa app** nei tre puntini di Chrome su PC e **Aggiungi a schermata
  Home** su telefono: il manifest è già corretto (`display: fullscreen`,
  icone presenti); Chrome lo propone quando la pagina è la pagina
  principale su HTTPS, come sarà su Render.
- Partita online vera tra due dispositivi (telefono + PC) con il codice
  stanza, e cinematic/tutorial con audio.
- Primo accesso dopo inattività: il piano free si addormenta dopo ~15
  minuti senza traffico e si risveglia in ~30-60 secondi al primo accesso.

## Limiti del piano gratuito (onesti)

- **Addormentamento**: dopo ~15 minuti senza visite il servizio si ferma;
  la prima visita dopo lo stop attende ~30-60 s. Con visite regolari resta
  sveglio. Se un giorno dà fastidio, il piano Render a pagamento più
  piccolo toglie lo stop (costa pochi euro al mese).
- **Stanze in memoria**: se il servizio si riavvia o si addormenta, le
  stanze aperte si azzerano e chi stava giocando deve crearne una nuova.
  Le stanze sono usa e getta per natura, quindi è accettabile; non si
  perdono progressi permanenti (non ce ne sono: il gioco non ha account
  né salvataggi).
- **Traffico**: il piano free regge tranquillamente un gioco per amici;
  non è fatto per centinaia di giocatori contemporanei.

## Aggiornare il sito dopo future modifiche al gioco

Il gioco continua a vivere nello spazio Muse. Quando cambia (nuove voci,
regole, grafica):

1. Fai la modifica nello spazio come sempre.
2. Copia la nuova build in questa cartella: `client/dist/` dello spazio →
   `public/` (sostituisci tutto).
3. Se sono cambiate le regole (`server/src/engine.ts`), ricompila il
   motore: `bun build server/engine.ts --target=node --format=esm
   --outfile=server/engine.mjs` dentro questa cartella.
4. Commit + push su GitHub: Render ridistribuisce da solo.

Il server (`server.mjs`) cambia solo se cambiano le azioni online
(`createRoom` / `joinRoom` / `getRoom` / `applyAction`).

## Nota sulla guida "Installa app" dentro al gioco

Nel menù del gioco c'è ancora la guida che parla del link muse.ai (spiega
che da lì non si installa). Sul nuovo sito quella guida è superata: Chrome
mostra direttamente **Installa app** perché il gioco è la pagina
principale. La guida resta come ripiego e non rompe nulla; se si vuole,
nella prossima modifica al gioco si può aggiornare il testo.

## Nota di versione — 26 dicembre 2026, 00:11 CET

- Presa della Bestia rituale: la pedina afferrata che scappa sganciandosi non può attaccare in quello stesso turno (torna a poterlo fare dal turno dopo); se il suo giocatore fa agire un altro pezzo, la pedina afferrata subisce 1 danno a fine turno.
- Scudo della Guardia nera: l'attacco in linea dell'Assalitore bestiale si blocca sulla prima pedina scudata, di qualsiasi tipo, e chi sta dietro è salvo (vale anche per le Torri bestiali che copiano l'Assalitore con lo Specchio del Caos).
- Motore di gioco ricompilato dalle regole aggiornate (`server/engine.mjs`).

## Nota di versione — 25 dicembre 2026, 23:51 CET

- Badge dei punti vita più piccoli: riquadri 24x18 su PC e 22x17 su mobile, SVG con fondo scuro, bordo oro e numero chiaro leggibile (rosso se la pedina è ferita), indipendenti dal tema del telefono.
- Regole, online, IA e voci invariati.
