# Project Fantàsia — sito web standalone

Il gioco completo (online con codice stanza, contro il computer, sullo
stesso schermo, cinematic e tutorial con voci) come sito web indipendente,
fuori da Muse, con il suo indirizzo. Il gioco è la pagina stessa, non sta
dentro un'altra pagina: per questo **schermo intero vero** e **Installa app**
in Chrome funzionano.

Versione del gioco inclusa: quella attuale dello spazio
`project-fantasia-online` (voce Jaina con paura e aggressività, pulsante
schermo intero, Bestia rituale corretta, manifesto PWA).

Aggiornamento 30 dicembre 2026, ore 13:15 CET — Specchio del Caos rivisto (v45)
- **Specchio del Caos: solo i danni, non le abilità.** Le Torri bestiali copiano **solo l'arma** dell'alleato scelto: copiando la **Signora dei mostri** prendono solo il Fuoco del caos 2d4 — **niente immortalità e niente -1 danno** (la protezione resta solo della Signora vera); copiando il **Re** prendono solo il Decapitatore 2d6, il Potere del Re non si copia. La Signora vera resta immortale finché nessun Aberrante è morto, poi -1 danno dopo il primo caduto e danni pieni dopo il secondo.
- **Unica eccezione — Bestia rituale:** la Torre che la copia attacca come lei: se **atterra in linea sulla casella di un nemico lo afferra occupandola**, mentre in casella **adiacente in linea** fa solo i danni, senza afferrare.
- **Gittata copiata:** la Torre-Specchio usa la **gittata dell'arma copiata, vincolata al suo movimento da Torre** (linee rette orizzontali/verticali): copiando l'Assalitore fa **2 danni perforanti a distanza** in linea retta; copiando Regina, Re o pedone colpisce in mischia adiacente in linea.
- **Scudo che blocca la linea:** l'attacco in linea dell'Assalitore (e della Torre-Specchio che lo copia) è perforante, ma si ferma sulla **prima pedina con lo scudo** della Guardia nera: **quella pedina subisce i danni** e le pedine dietro non vengono colpite. Lo scudo protegge ancora da tutti gli altri attacchi; l'immortalità della Signora resta intatta anche in linea.
- Regolamento, schede dei pezzi, tutorial (Bestie e tattica Oscuri) e IA aggiornati con le nuove regole (verificate nel codice dello spazio con 38/38 scenari passati; la suite precedente con la vecchia regola — protezione copiata dalla Torre — è superata).
- `public/` sostituita con la nuova build dello spazio online (bundle `index-m95aep5r.js`, 2D, senza THREE); `server/engine.ts` aggiornato e `server/engine.mjs` ricompilato (73,77 KB, diff limitato alle tre regole); `server.mjs`, `server/collectibles.*` e `render.yaml` invariati.
- **Nota**: il `CREATOR_CODE` su Render va ancora creato da Raffo (non è nel codice né nel repo).
- **Nota**: le tre tracce audio dei tutorial del Trono con testo cambiato (`tut-trono-6/8/9`) narrano ancora le vecchie regole e vanno ri-registrate con la voce approvata (come già segnalato il 29 dicembre).

Aggiornamento 30 dicembre 2026, ore 12:56 CET — Signora dei mostri e Potere del Re degli Oscuri (v44, contenuto dello spazio online v45)
- **Signora dei mostri (Regina delle Bestie)**: **immortale** finché **nessun** Mostro aberrante è morto. Morto il **primo Aberrante**, subisce **1 danno in meno da qualsiasi colpo** (un colpo da 1 danno non le fa alcun danno, ustione e presa comprese) finché non muore anche il **secondo**; da due caduti in poi subisce **danni pieni**. La stessa protezione vale per la Torre bestiale che la copia con lo Specchio del caos. Prima, dopo il primo Aberrante caduto, subiva sempre e solo 1 danno per colpo.
- **Re oscuro, Potere del Re — Luna urlante**: ora costa **3 PF** (era 4 PF) e dà sempre **+3 danni permanenti** a un alleato o a se stesso; se il Re ha 3 PF o meno, il costo lo ucciderebbe. Le altre fazioni pagano 2 PF, invariato.
- Regolamento, schede dei pezzi, tutorial e IA aggiornati con le nuove regole (verificate nel codice dello spazio con 21/21 scenari passati).
- `public/` sostituita con la nuova build v45 dello spazio online (bundle `index-61x31pws.js`, 2D, senza THREE); `server/engine.ts` aggiornato e `server/engine.mjs` ricompilato (72,97 KB, diff rispetto al precedente limitato alle due regole); `server.mjs`, `server/collectibles.*` e `render.yaml` invariati (nessuna nuova azione online, `collectibles.ts` byte-identico alla sorgente dello spazio).
- **Nota**: il `CREATOR_CODE` su Render va ancora creato da Raffo (non è nel codice né nel repo).

Aggiornamento 29 dicembre 2026, ore 23:07 CET — Fata degli abissi rivista, interfaccia in partita alleggerita (v43)
- **Fata degli abissi**: Raggio psichico ora **2d4 in mischia** (un avversario intorno a sé, in ogni direzione; prima era 2d4 a distanza in linea di visuale). **Trama ipnotica** ora fa **1 dado da 6** e **congela** il bersaglio, che perde il turno successivo (prima: 2 danni fissi + immobilizza). Il congelamento non vale contro il Talismano resiliente della Regina Cremisi, che subisce solo i danni.
- **Interfaccia in partita**: **intestazione rimossa** in partita e **pannello azioni in basso compattato**, per dare più spazio alla scacchiera.
- Regole, fazioni, testi e tutorial per il resto invariati: 4 fazioni giocabili (Oscuri, Bestie del Caos, Trono di Sangue e Sogni, Norvaliss), Primo Crepuscolo e Cittadella Fantasma "in arrivo".
- `public/` sostituita con la nuova build v43 dello spazio online (bundle `index-1b2dy983.js`, 2D, senza THREE); `server/engine.ts` aggiornato e `server/engine.mjs` ricompilato (72,63 KB); `server.mjs`, `server/collectibles.*` e `render.yaml` invariati.
- **Nota**: il `CREATOR_CODE` su Render va ancora creato da Raffo (non è nel codice né nel repo).

Aggiornamento 26 dicembre 2026, ore 15:52 CET — atmosfera fantasy
"Luna di Sangue": menù con castello gotico sotto la luna piena, petali
di rosa che cadono e nebbia bassa, scacchiera lucida di marmo nero e
oro, ambiente diverso per fazione che segue la fazione di turno (Oscuri
gotico blu notte con polvere di luna, Bestie del Caos foresta e fuoco
con braci, Trono castello e luna di sangue con petali), musiche per
scena e per fazione generate via WebAudio, suoni distinti per ogni
azione (movimento per fazione, attacco, dadi, scudo, Grido antico e
sacrificio, Incendio, cambio turno, vittoria e sconfitta, sincronizzati
online). Include anche: crash nel menù corretto, codice profilo a 40
caratteri, Collezionista di voci che attacca anche con un solo
bersaglio, Grido antico corretto (sacrificio di una pedina alleata
diversa dalla marchiata e mai un'Anima inafferrabile, marchiata a 1 PF),
Anima inafferrabile che attacca come gli altri pedoni (Lamento
dell'anima 3d2 in diagonale in avanti). Motore e collezionabili
ricompilati dalle sorgenti dello spazio; `server.mjs` accetta e inoltra
`sacrificeId` per la scelta `sacrificeChoice` online.

Aggiornamento 28 dicembre 2026, ore 23:21 CET — correzioni Norvaliss di Raffaele
- **Cap titan**: dopo il Colpo fratturante, nel turno successivo è in ricarica e **non può né muoversi né attaccare** (prima poteva attaccare di nuovo). Il blocco vale anche per l'arrocco, e l'IA non lo sceglie più come attaccante mentre è in ricarica.
- **Mecha pegasus, Propulsori**: può muoversi **prima dell'attacco OPPURE dopo l'attacco, mai in entrambi i momenti** (niente doppio movimento). Se si è già mosso prima di attaccare, dopo l'attacco resta fermo e il pulsante Propulsori non compare; se attacca senza essersi mosso, il pulsante compare e il movimento extra resta possibile. L'IA segue la stessa regola.
- Testi aggiornati ovunque (schede dei pezzi, regole, suggerimenti in partita, registri di gioco).
- `public/` sostituita con la nuova build (bundle `index-hsrpbjcy.js`, 2D, senza THREE); `server/engine.ts` aggiornato e `server/engine.mjs` ricompilato (68,70 KB); `server.mjs`, `server/collectibles.*` e `render.yaml` invariati.
- **Nota**: il `CREATOR_CODE` su Render va ancora creato da Raffo (non è nel codice né nel repo).

Aggiornamento 29 dicembre 2026, ore 22:25 CET — audio dei tutorial sistemato (v41)
- **Tutorial narrati: audio sistemato.** Le 36 tracce `tut-*.mp3` (9 per fazione, voce approvata stile Soul Calibur) ora si **ri-ascoltano da zero**: se la stessa traccia è già caricata, riparte da `currentTime = 0` invece di restare ferma alla fine. Inoltre all'apertura del tutorial le **9 tracce della fazione vengono precaricate** (`preload = "auto"`), così a ogni tappa la voce parte subito, senza attese di rete.
- Regole, fazioni, testi e tutorial invariati rispetto alla v38: 4 fazioni giocabili (Oscuri, Bestie del Caos, Trono di Sangue e Sogni, Norvaliss), Primo Crepuscolo e Cittadella Fantasma "in arrivo", schede di valutazione 48/60 sotto ogni fazione, regole finali di bilanciamento (Re Oscuri 4 PF, Bestia adiacente 2d4 senza presa, Guardia nera e Cap titan 2d4, Pegasus +1, Grido 2 PF, Fata 2d4, Signora a scalini, legame 2 PF, Luna +3).
- `public/` sostituita con la nuova build v41 dello spazio online (bundle `index-fcxs2c92.js`, 2D, senza THREE); `server/` invariato: `server/engine.ts` e `server/collectibles.ts` sono byte-identici alle sorgenti dello spazio e i `.mjs` compilati sono già allineati (verifica con ricompilazione in `/tmp`: `collectibles.mjs` identico, `engine.mjs` identico a meno del commento col percorso sorgente).
- **Nota**: il `CREATOR_CODE` su Render va ancora creato da Raffo (non è nel codice né nel repo).

Aggiornamento 29 dicembre 2026, ore 21:35 CET — nuove regole di bilanciamento (modello matematico v2)
- **Re Oscuri, Potere del Re — Luna urlante**: ora costa **4 PF** (le altre fazioni pagano 2 PF) e dà +3 danni permanenti a un alleato o a se stesso; se il Re ha 4 PF o meno, il costo lo ucciderebbe.
- **Bestia rituale**: può attaccare un avversario in una **casella adiacente** intorno a sé con 2d4 **senza afferrarlo** (solo danni, resta dov'è); la presa resta solo sull'ultima casella della L.
- **Guardia nera**: Fendente potente ora **2d4** (prima 3d3).
- **Cap titan**: Colpo fratturante ora **2d4** (prima 1d8), ricarica invariata (il turno dopo lo sparo non può né muoversi né attaccare).
- **Mecha pegasus**: se attacca **prima di muoversi** (da fermo), il Colpo ionico fa **+1 danni**; Propulsori invariati (movimento prima OPPURE dopo l'attacco, mai entrambi).
- **Grido antico (Trono)**: costo **2 PF**, la creatura marchiata si salva a **1 PF** sacrificando un'altra pedina alleata (diversa dalla marchiata, mai un'Anima inafferrabile).
- **Fata degli abissi**: Raggio psichico ora **2d4 a distanza** (prima pedina in linea di visuale, retta o diagonale, senza oltrepassarla; prima era 1d6 in mischia); Trama ipnotica invariata (2 danni fissi + immobilizza).
- **Signora dei mostri, protezione a scalini**: immortale finché **nessun** Mostro aberrante è morto; dopo il primo Aberrante caduto subisce sempre e solo **1 danno per colpo** finché non muore anche il secondo; da due caduti in poi danni normali. Vale anche per la Torre bestiale che la copia con lo Specchio del caos.
- **Legame (Bestie)**: Potere del Re ora costa **2 PF** espliciti.
- **Schede di valutazione delle fazioni**: totale identico **48/60** per tutte e quattro le fazioni, ognuna con una dote suprema a 10 evidenziata in oro (Oscuri Poteri, Bestie Versatilità, Trono Velocità, Norvaliss Precisione); Primo Crepuscolo e Cittadella Fantasma senza punteggi, in arrivo.
- `public/` sostituita con la nuova build dello spazio online (bundle `index-tvebp073.js`, 2D, senza THREE); `server/engine.ts` aggiornato e `server/engine.mjs` ricompilato (72,59 KB); `server.mjs`, `server/collectibles.*` e `render.yaml` invariati (nessuna nuova azione online: i tipi di azione del motore sono gli stessi).
- **Nota**: il `CREATOR_CODE` su Render va ancora creato da Raffo (non è nel codice né nel repo).

Aggiornamento 28 dicembre 2026, ore 22:50 CET — quarta fazione Norvaliss e lore completa
- **Nuova quarta fazione giocabile: Norvaliss** (Impero magitecnico) — Sentinella
  (QuadraX 3d2), Cap titan (Colpo fratturante 1d8 a distanza in linea, non perfora,
  il round dopo lo sparo non può muoversi), FORGIATO (Canto della lama 2d4, Stretta
  paralizzante attivabile ogni turno in diagonale in mischia), Mecha pegasus (Colpo
  ionico 2d4 intorno a sé, Propulsori: può muoversi prima e/o dopo l'attacco), Regina
  Cremisi (Sferzata divina 2d4, Talismano resiliente: immune alle condizioni
  speciali), Re assolutista (Infliggi ferite gravi 2d6, Potere del Re: sacrifica 2 PF
  per dare 3 PF a un alleato, una volta per partita). PF standard: pedone 5, altri 6,
  Re 10. Artwork magitecnici (acciaio, ottone, circuiti ciano), ambiente e musica
  dedicati; l'IA usa anche le nuove abilità. Selezionabile in tutte le modalità:
  contro il computer, stesso schermo e online con codice stanza.
- **Primo Crepuscolo e Cittadella Fantasma solo "in arrivo"**, non giocabili.
- **Lore completa**: apertura con la Profezia del Velo, sezione "La lore di
  Fantàsia" con i sei capitoli-racconto e l'arena rituale di Theren'Zai, al centro
  delle isole nel cielo, dove gli Oscuri hanno creato l'arena per decidere chi
  prende il Cristallo senza distruggere Fantàsia in una guerra vera.
- **Titolo "Project Fantàsia" gotico pulito**, senza sovrapposizioni né ombre
  doppie, anche su mobile. Logo **GearVII** e firma "Raffaele Sassone (RaffoxVII) —
  GearVII © 2026", senza la scritta "casa di produzione".
- **Collezione e Pass Battaglia "Luna di Sangue"**: aggiunte skin, carte e
  collezionabili Norvaliss (il catalogo cresce; il Profilo del Creatore li ha già
  tutti, compresi quelli futuri).
- `public/` sostituita con la build v37 dello spazio online (bundle
  `index-9302hhq8.js`, 2D, senza THREE); `server/engine.ts` e
  `server/collectibles.ts` aggiornati e `server/engine.mjs` (68,26 KB) e
  `server/collectibles.mjs` ricompilati; `server.mjs` aggiornato per Norvaliss
  online: `createRoom` accetta `norvaliss` come fazione e come
  `opponentFaction`, nuove azioni `paralyze` (Stretta paralizzante) e
  `propulsori`, cosmetici di stanza per tutte e quattro le fazioni.
  `render.yaml` invariato.
- **Nota**: il `CREATOR_CODE` su Render va ancora creato da Raffo (non è nel
  codice né nel repo): dashboard del servizio → Environment → Add Environment
  Variable, nome `CREATOR_CODE`, valore un codice lungo a scelta (minimo 8
  caratteri), poi Save e redeploy. Senza di esso il Profilo del Creatore non si
  può rivendicare sul sito live.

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

## Nota di versione — 26 dicembre 2026, 01:06 CET

- Nuova terza fazione giocabile: **Trono di Sangue e Sogni** (fate malvagie Unseelie) — Anima inafferrabile, Collezionista di voci, Ronan delle fiamme (Incendio con ustione), Maestro degli inganni (Inganno finale), Fata degli abissi (Raggio psichico e Trama ipnotica), Signore di Sanguesogno (Grido antico con sacrificio della creatura marchiata). PF standard: pedone 5, altri 6, Re 10. Artwork in stile dark fantasy gotico (armatura scura e oro/bronzo).
- Collezione e Pass Battaglia **"Luna di Sangue"** (build precedente): 20 livelli con XP a partita finita, Reliquie del Cristallo (Sangue, Spettrale, Vuoto, Eterno), skin per fazione, 4 temi del campo, 4 dadi, 4 effetti, carte collezionabili con foil, titoli, cornici ed emote in partita. Tutto solo estetico e gratis.
- Server del sito aggiornato per la terza fazione: `createRoom` accetta `opponentFaction` (chi crea sceglie anche la fazione avversaria), stanze Trono vs qualsiasi fazione, nuove azioni `incendio` e `sacrificeChoice`, `attackId` per Trama ipnotica, e azione `sendEmote`. Motore ricompilato (`server/engine.mjs`, 55,46 KB).
- Nota: i profili della Collezione (codice segreto, XP, carte) restano salvati nel browser del giocatore sul sito standalone, perché il sito non ha un database; il gioco online e le stanze funzionano comunque.

## Nota di versione — 26 dicembre 2026, 01:25 CET

- Regola di Ronan delle fiamme corretta: se Ronan si muove, poi può attaccare con Incendio dalla nuova casella; se invece attacca prima di muoversi, in quel turno non può più muoversi (né lui né un'altra pedina). Incendio colpisce tutte le pedine sulle 3 caselle della L scelta (2 passi nella direzione lunga, poi 1 di lato, arrivo compreso), alleate comprese: 2 danni ciascuna e 1 danno da ustione all'inizio del turno successivo, una sola volta.
- Artwork veri di Anima inafferrabile e Collezionista di voci (prima erano emblemi SVG segnaposto): ora tutti e 6 i pezzi del Trono hanno artwork generati in stile dark fantasy gotico.
- Collezionabili anche per il Trono di Sangue e Sogni: skin Trono, carte delle 6 pedine e titoli/frasi nel Pass Battaglia "Luna di Sangue".
- Motore di gioco ricompilato dalle regole aggiornate (`server/engine.mjs`); `server.mjs` e `render.yaml` invariati.

## Nota di versione — 26 dicembre 2026, 01:31 CET

- **Profili collezionabili ora funzionano anche sul sito.** Prima sul sito
  standalone la Collezione e il Pass Battaglia non potevano funzionare:
  il client chiamava le azioni profilo (`getProfile`, `equipCosmetic`,
  `recordMatch`) che il server del sito non aveva, quindi il profilo non
  si caricava mai. Ora il server le implementa con la stessa logica dello
  spazio Muse: profili per nome + codice segreto, XP del Pass Battaglia,
  carte (anche foil), equipaggiamento validato dal server e cosmetici
  sincronizzati nelle stanze online. I profili vivono sul server (memoria
  + file `server/profiles.json`, che non va mai caricato su GitHub: è già
  in `.gitignore`); sopravvivono ai risvegli dallo sleep, ma un nuovo
  deploy li azzera — in quel caso basta ricreare il profilo e, per il
  Creatore, ripetere la rivendicazione qui sotto.
- **Profilo del Creatore: tutto già sbloccato, anche sul sito.**
  Nel sito standalone non esiste l'identità proprietario di Muse, quindi
  il riconoscimento equivalente è il **codice Creatore**: una variabile
  d'ambiente `CREATOR_CODE` da impostare su Render (dashboard del
  servizio → Environment → Add Environment Variable, nome `CREATOR_CODE`,
  valore un codice lungo e casuale a scelta di Raffo, minimo 8 caratteri;
  poi Save e redeploy). **Mai scriverlo nel codice o nel repo**, che è
  pubblico: chiunque lo leggesse potrebbe sbloccare tutto.
  Per rivendicare il profilo del Creatore: aprire il gioco, andare in
  Collezione, scrivere il proprio nome giocatore e inserire il codice
  Creatore nel campo "Codice profilo segreto", poi "Carica la collezione".
  Il profilo viene marcato Creatore in modo permanente: Pass Battaglia al
  massimo, tutte le carte normali e foil, ogni oggetto del catalogo
  sbloccato — compresi quelli di fazioni e stagioni future appena entrano
  nel catalogo. Da quel momento bastano nome + codice profilo segreto
  (quello rilasciato alla creazione) per ritrovarlo su telefono e PC.
  Senza il codice Creatore nessuno può attivarlo: gli altri giocatori
  sbloccano tutto solo giocando e livellando il Pass Battaglia.
- `server.mjs` aggiornato con le azioni profilo e i cosmetici in stanza;
  nuovo modulo `server/collectibles.mjs` (compilato da
  `server/collectibles.ts`, stessa logica dello spazio). Motore di gioco
  invariato (`server/engine.ts` identico, `server/engine.mjs` invariato).

## Nota di versione — 26 dicembre 2026, 01:44 CET

- **Collezionabili molto più vasti.** Pass Battaglia da 20 a 30 livelli
  ("Luna di Sangue", con ricompense fino al livello 30: Regno e Cristallo
  Primordiale, titolo "Dio di Fantàsia"), catalogo da 52 a **118 oggetti
  in 16 categorie**: nuove categorie Ritratti profilo, Stendardi
  personali, Aure delle pedine, Retri delle carte, Effetti di vittoria e
  Musiche ambient, oltre a skin, campi, dadi, effetti, Reliquie, titoli,
  cornici e frasi per Oscuri, Bestie e Trono.
- **Carte: da 18 a 30** (6 per fazione in due edizioni: "Luna di Sangue"
  e "Cristallo Primordiale"), con edizioni foil vinte a fine partita.
- **20 Imprese permanenti** del profilo (traguardi con ricompense:
  vittorie, partite online, uccisioni, livello del Pass, carte
  collezionate...), visibili nella sezione Collezione.
- Tutto resta solo estetico e gratis, si sblocca giocando; il Profilo
  del Creatore (codice `CREATOR_CODE` su Render) ha già tutto, compresi
  gli oggetti futuri. Regole, online, IA e voci invariati.
- `server/collectibles.ts` aggiornato e `server/collectibles.mjs`
  ricompilato dalla sorgente dello spazio; `server.mjs`, `server/engine.mjs`,
  `server/engine.ts` e `render.yaml` invariati (il server importa dal
  modulo collezionabili solo nomi ancora presenti nella nuova versione).

## Aggiornamento 26 dicembre 2026, 01:48 CET — Difficoltà Eroica e Sentiero Eroico
- **Difficile rinominata Eroica** (Normale invariata): in "Sfida il computer"
  le difficoltà sono ora **Normale** ed **Eroica**.
- **Pass Battaglia uguale per tutti**: Normale, partite online con amici e
  stesso schermo danno gli stessi XP e le stesse carte standard.
  L'Eroica non accelera il Pass.
- **Sentiero Eroico** (solo vittorie contro il computer in Eroica):
  10 tappe (1, 2, 3, 5, 7, 10, 15, 20, 25, 30 vittorie), **28 collezionabili
  esclusivi** (skin Eroiche delle tre fazioni, Arena Eroica, Dadi dell'Eroe,
  Aura Eroica, Reliquia Cristallo Eroico Infernale, titoli, ritratti,
  cornici, stendardi, emote) e **6 Carte Eroiche** (una pescata a ogni
  vittoria in Eroica, foil al 34%). Il vecchio nome "difficile" è ancora
  accettato e letto come Eroica.
- `server/collectibles.ts` aggiornato e `server/collectibles.mjs`
  ricompilato; `server.mjs` allineato alla logica nuova (statistiche
  `heroicGames`/`heroicWins` al posto di `hardWins`, con migrazione dei
  profili vecchi; stessi XP/carte del Pass in Normale e con amici).
  `server/engine.mjs`, `server/engine.ts` e `render.yaml` invariati.

## Aggiornamento 26 dicembre 2026, 02:06 CET — Crash nel menù corretto e codice profilo a 40 caratteri
- **Crash nel menù corretto**: precaricamento degli artwork alleggerito, sfondo del menù ridotto e animazioni del menù ferme su telefono, così il gioco non si blocca più all'apertura.
- **Codice profilo segreto a 40 caratteri**: il campo del codice in Collezione ora accetta fino a 40 caratteri invece di 20, quindi un codice Creatore lungo non viene più tagliato all'inserimento.
- **Recupero Profilo del Creatore**: il proprietario può recuperare il profilo Creatore inserendo il codice Creatore nel campo "Codice profilo segreto" in Collezione; il profilo viene marcato Creatore in modo permanente.
- `server/engine.mjs`, `server/collectibles.mjs`, `server.mjs` e `render.yaml` invariati (il limite di 20 caratteri era solo lato client, ora corretto nella nuova build; il server accetta già codici di qualsiasi lunghezza da 8 caratteri in su, senza limite superiore).

## Aggiornamento 26 dicembre 2026, 11:06 CET — Collezionista di voci e Grido antico corretti
- **Collezionista di voci (Voci spezzate)**: ora attacca anche con un solo bersaglio — basta un nemico su una delle due caselle diagonali davanti a sé; se ci sono nemici su entrambe, lo stesso tiro li colpisce insieme. Prima servivano per forza due bersagli.
- **Grido antico (Signore di Sanguesogno)**: quando la creatura marchiata sta per morire, il giocatore sceglie quale pedina alleata sacrificare per salvarla a 1 PF — diversa dalla marchiata e mai un'Anima inafferrabile (il Signore di Sanguesogno resta sacrificabile, ma farlo perdere subito). Prima il potere non funzionava perché sacrificava la marchiata stessa.
- Motore di gioco ricompilato dalle regole aggiornate (`server/engine.mjs`, 58,59 KB); `server.mjs` corretto per far arrivare al motore l'id della pedina scelta per il sacrificio (prima veniva scartato e la scelta restava aperta); `server/collectibles.mjs` e `render.yaml` invariati.

## Aggiornamento 26 dicembre 2026, 11:09 CET — Anima inafferrabile attacca come gli altri pedoni
- **Anima inafferrabile (Lamento dell'anima, 3d2)**: ora attacca in diagonale in avanti come tutti gli altri pedoni, dopo il movimento o da ferma. Il blocco era la scelta "Trama ipnotica" della Fata degli abissi, che restava attiva e nascondeva i bersagli di ogni altra pedina: ora quella scelta vale solo per la Fata e si azzera a ogni cambio turno.
- Include anche le due correzioni precedenti: **Collezionista di voci** che attacca anche con un solo bersaglio, e **Grido antico** corretto (il giocatore sceglie quale pedina alleata sacrificare — diversa dalla marchiata e mai un'Anima inafferrabile — salvando la marchiata a 1 PF).
- `server.mjs` accetta e inoltra `sacrificeId` (validato come intero 0-63) per la scelta `sacrificeChoice` online; `server/engine.mjs` e `server/collectibles.mjs` invariati rispetto alla versione 11:06 CET, `render.yaml` invariato.

## Aggiornamento 26 dicembre 2026, 16:17 CET — Vista 3D completa e 54 forme collezionabili delle creature 3D
- **Vista 3D completa (tutte e tre le fazioni)**: scacchiera di marmo nero e oro sospesa tra montagne, castelli, nebbia, torce, luna di sangue e un drago che sorvola il campo; telecamera che ruota trascinando, zoom a pizzico o pulsanti, viste dall'alto e laterale. Tutte le 16 creature per fazione stanno in piedi come pedine vive modellate sui loro artwork, respirano da ferme, camminano quando si muovono, attaccano col loro potere, cadono quando muoiono; dadi 3D che rotolano sulla scacchiera. La vista Classica 2D resta sempre disponibile come alternativa.
- **54 forme collezionabili 3D, fatte apposta per ogni creatura**: 3 forme per ognuna delle 18 creature (3 fazioni × 6 pezzi), sbloccabili giocando in vista 3D con quella creatura a 6, 18 e 45 usi (mosse, attacchi e abilità). Solo estetica: cambiano finiture, aura e aureola sul campo 3D, mai regole, danni o dadi. Si equipaggiano dalla nuova scheda "Creature 3D" in Collezione e si vedono anche online, perché il server sincronizza le forme equipaggiate nella stanza. Il Profilo del Creatore le ha già tutte.
- Include tutto il resto: atmosfera "Luna di Sangue", musiche e suoni per scena e fazione, crash nel menù corretto, codice profilo a 40 caratteri, Collezionista di voci con un solo bersaglio, Grido antico corretto, Anima inafferrabile che attacca come gli altri pedoni.
- `server/collectibles.ts` aggiornato e `server/collectibles.mjs` ricompilato (nuove forme 3D); `server.mjs` aggiornato con la nuova azione `equipCreatureForm`, gli usi 3D in `recordMatch` (nuove forme sbloccate in `newCreatureForms`) e le forme equipaggiate nella vista stanza (`creatureForms` per fazione); `server/engine.mjs` e `render.yaml` invariati.

## Aggiornamento 26 dicembre 2026, 16:19 CET — Ritorno alla versione 2D "Luna di Sangue" (v35), vista 3D rimossa
- **Vista 3D rimossa su richiesta di Raffo**: il gioco torna alla versione 2D con atmosfera "Luna di Sangue" (menù con castello gotico, luna piena, petali di rosa e nebbia; scacchiera di marmo nero e oro; ambiente diverso per fazione). Niente più creature 3D, niente più scheda "Creature 3D" in Collezione e niente più 54 forme collezionabili 3D.
- Resta tutto il resto: musiche e suoni per scena e fazione, crash nel menù corretto, codice profilo a 40 caratteri, Collezionista di voci che attacca anche con un solo bersaglio, Grido antico corretto (sacrificio di una pedina alleata diversa dalla marchiata e mai un'Anima inafferrabile, marchiata a 1 PF), Anima inafferrabile che attacca come gli altri pedoni.
- `public/` sostituita con la build v35 (bundle `index-pype0xyf.js`, senza THREE); `server/collectibles.ts` e `server/collectibles.mjs` ricompilati dalla v35 (senza forme 3D); `server.mjs` ripulito dalla logica delle forme 3D (azione `equipCreatureForm` rimossa, `creatureUsage`/`newCreatureForms` rimossi da `recordMatch`, `creatureForms` rimosso dalla vista stanza) ma con `sacrificeId` intatto (validato come intero 0-63); `server/engine.mjs` e `render.yaml` invariati.
