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
// Azioni: createRoom, joinRoom, getRoom, applyAction.
// Le stanze vivono in memoria (come da regolamento del gioco sono usa e
// getta: nessuna cronologia oltre il registro della partita in corso).
// Un riavvio del server azzera le stanze aperte: chi sta giocando deve
// crearne una nuova. Il gioco in locale (stesso schermo) e contro il
// computer non usano il server: funzionano anche se il server è giù.
//
// Zero dipendenze esterne: solo Node.js >= 20. Avvio: `node server.mjs`
// Porta: variabile d'ambiente PORT (Render la imposta da solo), default 3000.

import http from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  applyGameAction,
  freshState,
  other,
} from "./server/engine.mjs";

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

function factionOf(room, token) {
  if (token && token === room.hostToken) return room.hostFaction;
  if (token && room.guestToken && token === room.guestToken) return other(room.hostFaction);
  return null;
}

function view(room, token, ok = true, error = null) {
  return {
    ok,
    error,
    code: room.code,
    version: room.version,
    you: factionOf(room, token),
    hostFaction: room.hostFaction,
    guestJoined: room.guestToken !== null,
    state: room.state,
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
  if (faction !== "oscuri" && faction !== "bestie") fail("Fazione non valida.");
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
      return { type: "attack", r: action.r, c: action.c };
    case "shield":
      if (!intId(action.guardiaId) || !intId(action.targetId)) fail("Scudo non valido.");
      return { type: "shield", guardiaId: action.guardiaId, targetId: action.targetId };
    case "shieldRemove":
      if (!intId(action.guardiaId)) fail("Scudo non valido.");
      return { type: "shieldRemove", guardiaId: action.guardiaId };
    case "kingPower":
      if (!intId(action.targetId)) fail("Potere del Re non valido.");
      return { type: "kingPower", targetId: action.targetId };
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
    const timerOn = args?.timerOn === true;
    const names = { oscuri: "", bestie: "" };
    names[faction] = name;
    const state = freshState(names, timerOn);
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
        guestJoined: false,
        state: null,
        token: null,
      };
    }
    if (room.guestToken !== null) {
      return {
        ...view(room, "", false, "La stanza è già piena: la partita è tra due giocatori. Puoi guardarla come spettatore."),
        token: null,
      };
    }
    const guestFaction = other(room.hostFaction);
    room.state.names[guestFaction] = name;
    const token = newToken();
    room.guestToken = token;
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
        guestJoined: false,
        state: null,
      };
    }
    return view(room, token);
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
        guestJoined: false,
        state: null,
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
