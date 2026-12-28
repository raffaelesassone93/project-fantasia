// Server standalone di Project Fantàsia (senza Muse).
//
// Serve i file statici del gioco (cartella public/, build del client
// già compilata) e implementa l'unico endpoint che il client usa:
//
//   POST /actions   body JSON { action, args, actionCallId }
//                   risposta JSON { data: {...} } oppure { error: "..." }
//
// È lo stesso protocollo che il client usava verso lo spazio Muse
// (createActionClient di @hatch/space-sdk): il client non è stato
// modificato, cambia solo il server dietro.
//
// Azioni: createRoom, joinRoom, getRoom, applyAction, sendEmote,
// getProfile, equipCosmetic, recordMatch.
// createRoom accetta anche opponentFaction (Oscuri, Bestie del Caos o
// Trono di Sangue e Sogni): le stanze online supportano tutte e tre le
// fazioni, come nel gioco originale.
// Le stanze vivono in memoria (come da regolamento del gioco sono usa e
// getta: nessuna cronologia oltre il registro della partita in corso).
// Un riavvio del server azzera le stanze aperte: chi sta giocando deve
// crearne una nuova. Il gioco in locale (stesso schermo) e contro il
// computer non usano il server: funzionano anche se il server è giù.
//
// Profili collezionabili (Pass Battaglia, Reliquie, skin, carte):
// vivono sul server, in memoria + file JSON (server/profiles.json,
// best-effort: sopravvive ai risvegli dallo sleep, un nuovo deploy li
// azzera). Ogni profilo ha nome + codice segreto (rilasciato alla
// creazione): solo chi ha il codice può caricarlo o modificarlo.
// Profilo del Creatore: nel sito standalone non esiste l'identità
// proprietario di Muse, quindi il riconoscimento equivalente è il
// codice Creatore, variabile d'ambiente CREATOR_CODE impostata da
// Raffo nella dashboard di Render (mai nel repo, che è pubblico).
// Chi carica un profilo inserendo il codice Creatore al posto del
// codice profilo segreto lo marca Creatore in modo permanente: da
// quel momento ha già tutto sbloccato, di ogni fazione anche futura
// (lo sblocco è dinamico, nel modulo collezionabili condiviso), e gli
// basta nome + codice per ritrovarlo. Senza quel codice nessuno può
// attivarlo: per tutti gli altri tutto si sblocca livellando il Pass.
//
// Zero dipendenze esterne: solo Node.js >= 20. Avvio: `node server.mjs`
// Porta: variabile d'ambiente PORT (Render la imposta da solo), default 3000.

import http from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  applyGameAction,
  emptyNames,
  freshState,
} from "./server/engine.mjs";
import {
  ALL_PHRASES,
  DEFAULT_EQUIPPED,
  HEROIC_CARD_DEFS,
  allCardsOwned,
  drawCard,
  effectiveLevel,
  isUnlocked,
  itemOf,
  sanitizeEquipped,
} from "./server/collectibles.mjs";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const PUBLIC_DIR = resolve(__dirname, "public");
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";

// ---------------------------------------------------------------------------
// Stanze in memoria
// ---------------------------------------------------------------------------

/** @type {Map<string, Room>} */
const rooms = new Map();

const ROOM_TTL_MS = 24 * 60 * 60 * 1000; // una stanza scade dopo 24 ore
const MAX_ROOMS = 500;

function newToken() {
  return randomBytes(24).toString("hex");
}

function newCode() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(5);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

/** Fazione dell'ospite: quella scelta da chi ha creato la stanza. */
function guestFactionOf(room) {
  if (room.opponentFaction && room.opponentFaction !== room.hostFaction) {
    return room.opponentFaction;
  }
  // Stanze vecchie: l'altra delle due fazioni classiche.
  return room.hostFaction === "oscuri" ? "bestie" : "oscuri";
}

function factionOf(room, token) {
  if (token && token === room.hostToken) return room.hostFaction;
  if (token && room.guestToken && token === room.guestToken) return guestFactionOf(room);
  return null;
}

function view(room, token, ok = true, error = null) {
  // I cosmetici sono quelli dei profili dei due giocatori (se caricati):
  // per il Creatore tutto è sbloccato, quindi i suoi equipaggiamenti
  // leggendari si vedono anche online.
  const cosmetics = {
    oscuri: { ...DEFAULT_EQUIPPED },
    bestie: { ...DEFAULT_EQUIPPED },
    trono: { ...DEFAULT_EQUIPPED },
    norvaliss: { ...DEFAULT_EQUIPPED },
  };
  cosmetics[room.hostFaction] = room.hostCosmetics || { ...DEFAULT_EQUIPPED };
  cosmetics[guestFactionOf(room)] = room.guestCosmetics || { ...DEFAULT_EQUIPPED };
  return {
    ok,
    error,
    code: room.code,
    version: room.version,
    you: factionOf(room, token),
    hostFaction: room.hostFaction,
    opponentFaction: guestFactionOf(room),
    guestJoined: room.guestToken !== null,
    state: room.state,
    cosmetics,
    emote: { seq: room.emoteSeq || 0, by: room.emoteBy || null, text: room.emoteText || null },
  };
}

function pruneRooms() {
  if (rooms.size <= MAX_ROOMS) {
    const now = Date.now();
    for (const [code, room] of rooms) {
      if (now - room.updatedAt > ROOM_TTL_MS) rooms.delete(code);
    }
    return;
  }
  // Oltre il limite: tieni solo le 400 stanze aggiornate più di recente.
  const sorted = [...rooms.values()].sort((a, b) => b.updatedAt - a.updatedAt);
  rooms.clear();
  for (const room of sorted.slice(0, 400)) rooms.set(room.code, room);
}
setInterval(pruneRooms, 60 * 60 * 1000).unref();

// ---------------------------------------------------------------------------
// Profili collezionabili (Pass Battaglia, Reliquie, skin, carte)
// ---------------------------------------------------------------------------

/**
 * Codice Creatore: variabile d'ambiente CREATOR_CODE, impostata da
 * Raffo nella dashboard di Render (Environment), mai nel repo.
 * È l'equivalente standalone dell'identità proprietario di Muse
 * (ctx.viewer.isOwner): solo chi lo conosce può marcare un profilo
 * come Creatore. Se non è impostata (o è troppo corta), nessun
 * profilo può diventare Creatore. Non viene mai restituita al client.
 */
const CREATOR_CODE_RAW = (process.env.CREATOR_CODE || "").trim();
const CREATOR_CODE = CREATOR_CODE_RAW.length >= 8
  ? CREATOR_CODE_RAW.toUpperCase().replace(/[^A-Z0-9]/g, "")
  : "";
if (CREATOR_CODE_RAW && !CREATOR_CODE) {
  console.warn("CREATOR_CODE ignorato: troppo corto (minimo 8 caratteri).");
}

const PROFILES_FILE = join(__dirname, "server", "profiles.json");

/** @type {Map<string, object>} chiave: nome normalizzato */
const profiles = new Map();

function loadProfiles() {
  try {
    if (!existsSync(PROFILES_FILE)) return;
    const list = JSON.parse(readFileSync(PROFILES_FILE, "utf8"));
    if (Array.isArray(list)) {
      for (const p of list) {
        if (p && typeof p.nameKey === "string") profiles.set(p.nameKey, p);
      }
    }
    console.log(`Profili caricati: ${profiles.size}`);
  } catch (error) {
    console.warn("Profili non caricabili, si parte da zero:", error?.message);
  }
}

/**
 * Salvataggio sincrono a ogni modifica: i profili sono pochi e il file
 * è piccolo, e così nessun dato si perde se il processo viene fermato
 * (sleep del piano gratuito, riavvio, deploy) subito dopo un'azione.
 */
function saveProfiles() {
  try {
    mkdirSync(join(__dirname, "server"), { recursive: true });
    writeFileSync(PROFILES_FILE, JSON.stringify([...profiles.values()], null, 2));
  } catch (error) {
    console.warn("Salvataggio profili fallito:", error?.message);
  }
}

function nameKeyOf(name) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function normalizeToken(token) {
  return String(token || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function hashToken(token) {
  return createHash("sha256").update(normalizeToken(token)).digest("hex");
}

function newProfileToken() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(12);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

function statsOf(p) {
  return {
    xp: p.xp, games: p.games, wins: p.wins,
    onlineGames: p.onlineGames, onlineWins: p.onlineWins,
    heroicGames: p.heroicGames ?? 0,
    // Profili vecchi avevano hardWins: vale come vittorie Eroiche.
    heroicWins: p.heroicWins ?? p.hardWins ?? 0,
    captures: p.captures,
    creator: p.isCreator,
  };
}

function loadProfile(name) {
  return profiles.get(nameKeyOf(name)) ?? null;
}

/**
 * Profilo con autenticazione: il nome da solo non basta.
 * - profilo nuovo: viene creato e rilascia il codice segreto (una volta);
 * - profilo esistente: serve il codice giusto, altrimenti niente accesso.
 *
 * Profilo del Creatore: se il codice inserito è il codice Creatore
 * (CREATOR_CODE), il profilo viene marcato Creatore in modo permanente
 * e il codice Creatore vale anche come autenticazione per quel profilo.
 * Da quel momento il profilo ha già tutto sbloccato, di ogni fazione
 * anche futura, e gli basta nome + codice (profilo o Creatore) per
 * ritrovarlo ovunque. Nessun altro giocatore può attivarlo.
 */
function ensureProfile(name, token = "") {
  const clean = checkName(name);
  const cleanToken = normalizeToken(token);
  const isCreatorCode = Boolean(CREATOR_CODE) && cleanToken.length >= 8 && cleanToken === CREATOR_CODE;
  const existing = loadProfile(clean);
  if (!existing) {
    const issuedToken = newProfileToken();
    const row = {
      nameKey: nameKeyOf(clean), displayName: clean,
      tokenHash: hashToken(issuedToken),
      isCreator: isCreatorCode,
      xp: 0, games: 0, wins: 0, onlineGames: 0, onlineWins: 0,
      heroicGames: 0, heroicWins: 0, captures: 0,
      equipped: { ...DEFAULT_EQUIPPED },
      cards: {}, countedMatches: [],
      updatedAt: new Date().toISOString(),
    };
    profiles.set(row.nameKey, row);
    saveProfiles();
    return { profile: row, issuedToken, authorized: true };
  }
  // Migrazione profili vecchi: hardWins diventa heroicWins.
  if (existing.heroicWins === undefined) {
    existing.heroicWins = existing.hardWins ?? 0;
    existing.heroicGames = existing.heroicGames ?? 0;
    delete existing.hardWins;
    existing.updatedAt = new Date().toISOString();
    saveProfiles();
  }
  if (!existing.tokenHash) {
    // Profilo creato prima del codice segreto: il primo che lo carica
    // lo rivendica e riceve il codice.
    const issuedToken = newProfileToken();
    existing.tokenHash = hashToken(issuedToken);
    existing.isCreator = existing.isCreator || isCreatorCode;
    existing.updatedAt = new Date().toISOString();
    saveProfiles();
    return { profile: existing, issuedToken, authorized: true };
  }
  const authorized = (cleanToken.length >= 8 && hashToken(token) === existing.tokenHash)
    || isCreatorCode;
  if (authorized && isCreatorCode && !existing.isCreator) {
    existing.isCreator = true;
    existing.updatedAt = new Date().toISOString();
    saveProfiles();
  }
  return { profile: existing, issuedToken: null, authorized };
}

function profileView(p, ok = true, error = null, issuedToken = null) {
  const stats = statsOf(p);
  return {
    ok,
    error,
    name: p.displayName,
    xp: p.xp,
    // Creatore: Pass già al massimo; le statistiche restano quelle vere.
    level: effectiveLevel(stats),
    games: p.games,
    wins: p.wins,
    onlineGames: p.onlineGames,
    onlineWins: p.onlineWins,
    heroicGames: p.heroicGames ?? 0,
    heroicWins: p.heroicWins ?? p.hardWins ?? 0,
    captures: p.captures,
    equipped: sanitizeEquipped(p.equipped, stats),
    // Creatore: tutte le carte del catalogo, normali e foil, anche
    // di fazioni future appena aggiunte.
    cards: p.isCreator ? allCardsOwned(p.cards) : p.cards,
    creator: p.isCreator,
    profileToken: issuedToken,
  };
}

/** Vista senza dati per chi non ha il codice: non rivela nulla del profilo. */
function lockedProfileView(name, error) {
  return {
    ok: false,
    error,
    name: String(name || "").trim(),
    xp: 0, level: 1, games: 0, wins: 0,
    onlineGames: 0, onlineWins: 0, heroicGames: 0, heroicWins: 0, captures: 0,
    equipped: { ...DEFAULT_EQUIPPED },
    cards: {},
    creator: false,
    profileToken: null,
  };
}

const LOCKED_ERROR =
  "Questo nome ha già un profilo: inserisci il suo codice profilo segreto per caricarlo. Se è la prima volta, usa un nome nuovo oppure il codice che ti è stato mostrato alla creazione.";

/** Cosmetici da mostrare in stanza: sola lettura, non crea profili. */
function cosmeticsForName(name) {
  const p = loadProfile(name);
  if (!p) return { ...DEFAULT_EQUIPPED };
  return sanitizeEquipped(p.equipped, statsOf(p));
}

loadProfiles();

// ---------------------------------------------------------------------------
// Validazione degli input (stesse regole del server originale)
// ---------------------------------------------------------------------------

function fail(message) {
  const error = new Error(message);
  error.status = 400;
  throw error;
}

function isInt(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}

function checkName(name) {
  if (typeof name !== "string") fail("Scrivi il tuo nome.");
  const clean = name.trim();
  if (clean.length < 1) fail("Scrivi il tuo nome.");
  if (clean.length > 24) fail("Il nome è troppo lungo (massimo 24 caratteri).");
  if (/[<>]/.test(clean)) fail("Il nome non può contenere < o >.");
  return clean;
}

function checkFaction(faction) {
  if (faction !== "oscuri" && faction !== "bestie" && faction !== "trono" && faction !== "norvaliss") fail("Fazione non valida.");
  return faction;
}

function checkCode(code) {
  if (typeof code !== "string") fail("Codice stanza non valido.");
  const clean = code.trim().toUpperCase();
  if (clean.length < 4 || clean.length > 8) fail("Codice stanza non valido.");
  return clean;
}

function checkToken(token, { required = false } = {}) {
  if (typeof token !== "string") fail("Token non valido.");
  if (required && token.length < 1) fail("Token mancante.");
  if (token.length > 80) fail("Token non valido.");
  return token;
}

function validateGameAction(action) {
  if (!action || typeof action !== "object" || typeof action.type !== "string") {
    fail("Azione di gioco non valida.");
  }
  const intId = (value) => isInt(value, 0, 63);
  const intSq = (value) => isInt(value, 0, 7);
  switch (action.type) {
    case "rollFirst":
    case "skipMove":
    case "backToMove":
    case "undoMove":
    case "endTurn":
    case "timeout":
    case "resign":
    case "rematch":
      return { type: action.type };
    case "mirror":
      if (typeof action.key !== "string" || action.key.length < 1 || action.key.length > 20) {
        fail("Scelta dello Specchio non valida.");
      }
      return { type: "mirror", key: action.key };
    case "move":
      if (!intId(action.pieceId) || !intSq(action.r) || !intSq(action.c)) fail("Mossa non valida.");
      return { type: "move", pieceId: action.pieceId, r: action.r, c: action.c };
    case "chooseAttacker":
      if (!intId(action.pieceId)) fail("Attaccante non valido.");
      return { type: "chooseAttacker", pieceId: action.pieceId };
    case "attack":
      if (!intSq(action.r) || !intSq(action.c)) fail("Attacco non valido.");
      if (action.attackId !== undefined && (typeof action.attackId !== "string" || action.attackId.length > 20)) {
        fail("Attacco non valido.");
      }
      return { type: "attack", r: action.r, c: action.c, attackId: action.attackId };
    case "incendio":
      if (!intId(action.pieceId) || !intSq(action.r) || !intSq(action.c)) fail("Incendio non valido.");
      return { type: "incendio", pieceId: action.pieceId, r: action.r, c: action.c };
    case "sacrificeChoice":
      if (typeof action.accept !== "boolean") fail("Scelta di sacrificio non valida.");
      // Grido antico (nuova regola): chi accetta sceglie quale pedina alleata
      // sacrificare — diversa dalla creatura marchiata e mai un'Anima
      // inafferrabile. L'id deve arrivare al motore, altrimenti la scelta
      // resta aperta per sempre.
      if (action.sacrificeId !== undefined && !intId(action.sacrificeId)) {
        fail("Scelta di sacrificio non valida.");
      }
      return { type: "sacrificeChoice", accept: action.accept, sacrificeId: action.sacrificeId };
    case "shield":
      if (!intId(action.guardiaId) || !intId(action.targetId)) fail("Scudo non valido.");
      return { type: "shield", guardiaId: action.guardiaId, targetId: action.targetId };
    case "shieldRemove":
      if (!intId(action.guardiaId)) fail("Scudo non valido.");
      return { type: "shieldRemove", guardiaId: action.guardiaId };
    case "kingPower":
      if (!intId(action.targetId)) fail("Potere del Re non valido.");
      return { type: "kingPower", targetId: action.targetId };
    case "paralyze":
      if (!intId(action.forgiatoId) || !intId(action.targetId)) fail("Stretta paralizzante non valida.");
      return { type: "paralyze", forgiatoId: action.forgiatoId, targetId: action.targetId };
    case "propulsori":
      return { type: "propulsori" };
    default:
      fail("Azione di gioco sconosciuta.");
  }
}

// ---------------------------------------------------------------------------
// Azioni (stessa logica del server originale)
// ---------------------------------------------------------------------------

const Actions = {
  createRoom(args) {
    const name = checkName(args?.name);
    const faction = checkFaction(args?.faction);
    // Chi crea sceglie anche la fazione dell'avversario; se non la sceglie
    // o è uguale alla sua, vale il default del server originale.
    const opponentFaction =
      args?.opponentFaction && args.opponentFaction !== faction &&
      (args.opponentFaction === "oscuri" || args.opponentFaction === "bestie" || args.opponentFaction === "trono" || args.opponentFaction === "norvaliss")
        ? args.opponentFaction
        : faction === "oscuri" ? "bestie" : "oscuri";
    const timerOn = args?.timerOn === true;
    const names = emptyNames();
    names[faction] = name;
    // Chi crea sta in basso, l'ospite in alto: la direzione di avanzata
    // segue il lato, qualunque coppia di fazioni sia.
    const state = freshState(names, timerOn, [opponentFaction, faction]);
    const token = newToken();
    for (let attempt = 0; attempt < 8; attempt++) {
      const code = newCode();
      if (rooms.has(code)) continue;
      const room = {
        code,
        state,
        version: 1,
        hostToken: token,
        guestToken: null,
        hostFaction: faction,
        opponentFaction,
        hostCosmetics: cosmeticsForName(name),
        guestCosmetics: null,
        emoteSeq: 0,
        emoteBy: null,
        emoteText: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      rooms.set(code, room);
      return { ...view(room, token), token };
    }
    fail("Non riesco a generare un codice stanza libero, riprova.");
  },

  joinRoom(args) {
    const code = checkCode(args?.code);
    const name = checkName(args?.name);
    const room = rooms.get(code);
    if (!room) {
      return {
        ok: false,
        error: "Stanza non trovata: controlla il codice e riprova.",
        code,
        version: 0,
        you: null,
        hostFaction: "oscuri",
        opponentFaction: "bestie",
        guestJoined: false,
        state: null,
        cosmetics: {
          oscuri: { ...DEFAULT_EQUIPPED },
          bestie: { ...DEFAULT_EQUIPPED },
          trono: { ...DEFAULT_EQUIPPED },
          norvaliss: { ...DEFAULT_EQUIPPED },
        },
        emote: { seq: 0, by: null, text: null },
        token: null,
      };
    }
    if (room.guestToken !== null) {
      return {
        ...view(room, "", false, "La stanza è già piena: la partita è tra due giocatori. Puoi guardarla come spettatore."),
        token: null,
      };
    }
    const guestFaction = guestFactionOf(room);
    room.state.names[guestFaction] = name;
    const token = newToken();
    room.guestToken = token;
    room.guestCosmetics = cosmeticsForName(name);
    room.version += 1;
    room.updatedAt = Date.now();
    return { ...view(room, token), token };
  },

  getRoom(args) {
    const code = checkCode(args?.code);
    const token = checkToken(args?.token ?? "");
    const room = rooms.get(code);
    if (!room) {
      return {
        ok: false,
        error: "Stanza non trovata: controlla il codice e riprova.",
        code,
        version: 0,
        you: null,
        hostFaction: "oscuri",
        opponentFaction: "bestie",
        guestJoined: false,
        state: null,
        cosmetics: {
          oscuri: { ...DEFAULT_EQUIPPED },
          bestie: { ...DEFAULT_EQUIPPED },
          trono: { ...DEFAULT_EQUIPPED },
          norvaliss: { ...DEFAULT_EQUIPPED },
        },
        emote: { seq: 0, by: null, text: null },
      };
    }
    return view(room, token);
  },

  sendEmote(args) {
    const code = checkCode(args?.code);
    const token = checkToken(args?.token, { required: true });
    const text = typeof args?.text === "string" ? args.text.trim() : "";
    if (text.length < 1 || text.length > 80) fail("Frase non valida.");
    const room = rooms.get(code);
    if (!room) {
      return {
        ok: false,
        error: "Stanza non trovata.",
        code,
        version: 0,
        you: null,
        hostFaction: "oscuri",
        opponentFaction: "bestie",
        guestJoined: false,
        state: null,
        cosmetics: {
          oscuri: { ...DEFAULT_EQUIPPED },
          bestie: { ...DEFAULT_EQUIPPED },
          trono: { ...DEFAULT_EQUIPPED },
          norvaliss: { ...DEFAULT_EQUIPPED },
        },
        emote: { seq: 0, by: null, text: null },
      };
    }
    const you = factionOf(room, token);
    if (!you) return view(room, token, false, "Non sei un giocatore di questa stanza.");
    // Come nel server originale, in stanza si possono lanciare solo le
    // frasi dei pacchetti emote del catalogo.
    if (!ALL_PHRASES.includes(text)) {
      return view(room, token, false, "Frase non disponibile.");
    }
    room.emoteText = text;
    room.emoteBy = you;
    room.emoteSeq = (room.emoteSeq || 0) + 1;
    room.updatedAt = Date.now();
    return view(room, token);
  },

  // --- Profili collezionabili (stessa logica del server originale) ---

  getProfile(args) {
    const name = checkName(args?.name);
    const token = typeof args?.token === "string" ? args.token : "";
    const { profile, issuedToken, authorized } = ensureProfile(name, token);
    if (!authorized) return lockedProfileView(name, LOCKED_ERROR);
    return profileView(profile, true, null, issuedToken);
  },

  equipCosmetic(args) {
    const name = checkName(args?.name);
    const token = typeof args?.token === "string" ? args.token : "";
    const category = args?.category;
    const itemId = args?.itemId;
    const { profile, issuedToken, authorized } = ensureProfile(name, token);
    if (!authorized) return lockedProfileView(name, LOCKED_ERROR);
    const item = itemOf(category, itemId);
    if (!item) return profileView(profile, false, "Oggetto non trovato.", issuedToken);
    if (!isUnlocked(item, statsOf(profile))) {
      return profileView(profile, false, `Non ancora sbloccato: ${item.name}. Continua a giocare!`, issuedToken);
    }
    const equipped = sanitizeEquipped(profile.equipped, statsOf(profile));
    equipped[category] = item.id;
    profile.equipped = equipped;
    profile.updatedAt = new Date().toISOString();
    saveProfiles();
    return profileView(profile, true, null, issuedToken);
  },

  recordMatch(args) {
    const name = checkName(args?.name);
    const token = typeof args?.token === "string" ? args.token : "";
    const { profile, issuedToken, authorized } = ensureProfile(name, token);
    const levelBefore = effectiveLevel(statsOf(profile));
    if (!authorized) {
      return {
        ...lockedProfileView(name, LOCKED_ERROR),
        counted: false, xpGained: 0, heroicMatch: false, heroicWin: false,
        levelBefore: 1, newCards: [],
      };
    }
    // Online il risultato lo verifica il server sulla stanza vera:
    // esito, catture e round vengono dallo stato, non dal client.
    let { won, captures, rounds, matchKey } = args;
    if (args?.mode === "online") {
      const room = args.roomCode ? rooms.get(String(args.roomCode).toUpperCase()) : null;
      const mine = room && args.roomToken ? factionOf(room, args.roomToken) : null;
      const state = room ? room.state : null;
      if (!room || !mine || !state || state.phase !== "over" || !state.winner) {
        return {
          ...profileView(profile, false, "Risultato online non verificabile: la stanza non risulta finita.", issuedToken),
          counted: false, xpGained: 0, heroicMatch: false, heroicWin: false,
          levelBefore, newCards: [],
        };
      }
      const opponentFaction = mine === room.hostFaction ? guestFactionOf(room) : room.hostFaction;
      won = state.winner === mine;
      captures = state.pieces.filter((pc) => pc.faction === opponentFaction && !pc.alive).length;
      rounds = state.round;
      matchKey = `online:${room.code}:${state.seq}`;
    }
    if (typeof won !== "boolean" || !Number.isInteger(captures) || !Number.isInteger(rounds)
      || typeof matchKey !== "string" || matchKey.length < 4 || matchKey.length > 120) {
      fail("Risultato partita non valido.");
    }
    if (profile.countedMatches.includes(matchKey)) {
      return { ...profileView(profile, true, null, issuedToken), counted: false, xpGained: 0, heroicMatch: false, heroicWin: false, levelBefore, newCards: [] };
    }
    // "difficile" è il vecchio nome: accettato e letto come Eroica.
    const difficulty = args.difficulty === "difficile" ? "eroica" : args.difficulty;
    // Partite troppo brevi (resa immediata) danno poco e niente carte:
    // il Pass si guadagna giocando davvero. Pass Battaglia uguale per
    // tutti: Normale, online con amici e stesso schermo danno gli
    // stessi XP e le stesse carte standard. L'Eroica non accelera il
    // Pass: in più alimenta solo il Sentiero Eroico e, se vinci, una
    // Carta Eroica esclusiva.
    const heroicMatch = args.mode === "solo" && difficulty === "eroica";
    const heroicWin = heroicMatch && won;
    const realGame = rounds >= 3;
    let xpGained = realGame ? 40 : 10;
    if (realGame && won) xpGained += 60;
    if (realGame) xpGained += Math.min(20, captures * 2);

    const newCards = [];
    if (realGame) {
      const draws = won ? 3 : 2;
      for (let i = 0; i < draws; i++) {
        const drawn = drawCard(0.16);
        const owned = profile.cards[drawn.key] ?? { n: 0, foil: 0 };
        owned.n += 1;
        if (drawn.foil) owned.foil += 1;
        profile.cards[drawn.key] = owned;
        newCards.push(drawn);
      }
      if (heroicWin) {
        const drawn = drawCard(0.34, HEROIC_CARD_DEFS);
        const owned = profile.cards[drawn.key] ?? { n: 0, foil: 0 };
        owned.n += 1;
        if (drawn.foil) owned.foil += 1;
        profile.cards[drawn.key] = owned;
        newCards.push(drawn);
      }
    }

    profile.xp += xpGained;
    profile.games += 1;
    profile.wins += won ? 1 : 0;
    profile.onlineGames += args.mode === "online" ? 1 : 0;
    profile.onlineWins += args.mode === "online" && won ? 1 : 0;
    profile.heroicGames = (profile.heroicGames ?? 0) + (heroicMatch ? 1 : 0);
    profile.heroicWins = (profile.heroicWins ?? profile.hardWins ?? 0) + (heroicWin ? 1 : 0);
    profile.captures += captures;
    profile.countedMatches = [...profile.countedMatches.slice(-199), matchKey];
    profile.updatedAt = new Date().toISOString();
    saveProfiles();
    return { ...profileView(profile, true, null, issuedToken), counted: true, xpGained, heroicMatch, heroicWin, levelBefore, newCards };
  },

  applyAction(args) {
    const code = checkCode(args?.code);
    const token = checkToken(args?.token, { required: true });
    if (!isInt(args?.version, 0, Number.MAX_SAFE_INTEGER)) fail("Versione non valida.");
    const action = validateGameAction(args?.action);
    const room = rooms.get(code);
    if (!room) {
      return {
        ok: false,
        error: "Stanza non trovata.",
        code,
        version: 0,
        you: null,
        hostFaction: "oscuri",
        opponentFaction: "bestie",
        guestJoined: false,
        state: null,
        cosmetics: {
          oscuri: { ...DEFAULT_EQUIPPED },
          bestie: { ...DEFAULT_EQUIPPED },
          trono: { ...DEFAULT_EQUIPPED },
          norvaliss: { ...DEFAULT_EQUIPPED },
        },
        emote: { seq: 0, by: null, text: null },
      };
    }
    const you = factionOf(room, token);
    if (!you) return view(room, token, false, "Non sei un giocatore di questa stanza.");
    if (args.version !== room.version) {
      return view(room, token, false, "La partita è andata avanti: stato aggiornato.");
    }
    // Il dado iniziale lo tira chi ha creato la stanza; la clessidra
    // scaduta può segnalarla chiunque dei due giocatori.
    if (action.type === "rollFirst" && you !== room.hostFaction) {
      return view(room, token, false, "Il dado iniziale lo tira chi ha creato la stanza.");
    }
    if (action.type !== "timeout" && action.type !== "rematch" && room.guestToken === null) {
      return view(room, token, false, "Aspetta che l'altro giocatore entri nella stanza.");
    }
    const result = applyGameAction(room.state, you, action);
    if (!result.ok) {
      return view(room, token, false, result.error ?? "Azione non consentita.");
    }
    room.version += 1;
    room.updatedAt = Date.now();
    return view(room, token);
  },
};

// ---------------------------------------------------------------------------
// File statici
// ---------------------------------------------------------------------------

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

const fileCache = new Map();
async function serveFile(res, filePath) {
  let entry = fileCache.get(filePath);
  if (!entry) {
    const body = await readFile(filePath);
    entry = {
      body,
      etag: `"${createHash("sha1").update(body).digest("hex").slice(0, 16)}"`,
      type: MIME[extname(filePath).toLowerCase()] || "application/octet-stream",
    };
    if (fileCache.size > 200) fileCache.clear();
    fileCache.set(filePath, entry);
  }
  res.writeHead(200, {
    "content-type": entry.type,
    "content-length": entry.body.length,
    etag: entry.etag,
    "cache-control": entry.type.startsWith("text/html")
      ? "no-cache"
      : "public, max-age=31536000, immutable",
  });
  res.end(entry.body);
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1_000_000) fail("Richiesta troppo grande.");
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8");
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    fail("Body JSON non valido.");
  }
}

// ---------------------------------------------------------------------------
// Server HTTP
// ---------------------------------------------------------------------------

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === "/healthz") {
      res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, rooms: rooms.size, uptimeSec: Math.round(process.uptime()) }));
      return;
    }

    if (pathname === "/actions" && req.method === "POST") {
      const body = await readJsonBody(req);
      const handler = Actions[body?.action];
      if (typeof handler !== "function") {
        res.writeHead(400, { "content-type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: `Azione sconosciuta: ${String(body?.action ?? "")}` }));
        return;
      }
      const data = handler(body.args ?? {});
      res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ data }));
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "Metodo non consentito." }));
      return;
    }

    // File statico; ogni percorso non-file torna alla home (single-page app).
    const requested = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const filePath = resolve(join(PUBLIC_DIR, normalize(requested)));
    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      res.end();
      return;
    }
    try {
      await serveFile(res, filePath);
    } catch {
      await serveFile(res, join(PUBLIC_DIR, "index.html"));
    }
  } catch (error) {
    const status = error?.status || 500;
    res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: error?.message || "Errore del server." }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Project Fantàsia in ascolto su http://${HOST}:${PORT}`);
});
