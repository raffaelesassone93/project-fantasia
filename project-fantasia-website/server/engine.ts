// Motore di gioco di Project Fantàsia — unica fonte delle regole.
// Usato dal server (validazione autorevole + dadi) e dal client
// (evidenziazioni, modalità stesso schermo, tutorial).
// Port fedele dell'implementazione originale (regolamento di Raffo, v1).

export type Faction = "oscuri" | "bestie";
export type PieceType = "pawn" | "rook" | "knight" | "bishop" | "queen" | "king";
export type Phase = "setup-roll" | "setup-mirror" | "move" | "action" | "over" | "tutorial";

export interface PieceDef {
  name: string;
  hp: number;
  atk: string;
  dice: [number, number] | null;
  fixed?: number;
  range: string;
  ability: string;
}

export const ROLE: Record<PieceType, string> = {
  pawn: "Pedone", rook: "Torre", knight: "Cavallo",
  bishop: "Alfiere", queen: "Regina", king: "Re",
};

export const DEFS: Record<Faction, Record<PieceType, PieceDef>> = {
  oscuri: {
    pawn: { name: "Soldato ombroso", hp: 5, atk: "Eminenza grigia", dice: [3, 2], range: "In mischia: diagonale in avanti",
      ability: "Nessuna abilità. Se raggiunge l'altro lato della scacchiera, la fazione ottiene +1 danni a ogni attacco (cumulabile)." },
    rook: { name: "Ombra della torre", hp: 6, atk: "Assalto funesto", dice: [3, 3], range: "In mischia: orizzontale o verticale, non in diagonale",
      ability: "<b>Passiva:</b> durante il movimento può oltrepassare un alleato posizionandosi subito dopo di esso, non oltre." },
    knight: { name: "Cavaliere errante", hp: 6, atk: "Freccia magica", dice: [1, 6], range: "A distanza: sull'ultima casella della L, in qualsiasi direzione",
      ability: "<b>Passiva:</b> la freccia intrappola l'avversario per 1 turno: non potrà muoversi né attaccare." },
    bishop: { name: "Guardia nera", hp: 6, atk: "Fendente potente", dice: [3, 3], range: "In mischia: in diagonale",
      ability: "<b>Attiva:</b> tocca un alleato adiacente (non se stessa) e gli dona uno scudo immune a danni e abilità. Ogni round può cambiare bersaglio, purché resti intorno alla pedina da proteggere." },
    queen: { name: "Regina oscura", hp: 6, atk: "Mietitrice", dice: [2, 4], range: "In mischia: un avversario intorno a sé",
      ability: "<b>Passiva:</b> finché è sul campo di battaglia, il suo Re può fare 2 passi di movimento." },
    king: { name: "Re oscuro", hp: 10, atk: "Luna urlante", dice: [2, 6], range: "In mischia: un avversario intorno a sé",
      ability: "<b>Potere del Re</b> (una sola volta, resta fino a fine partita): un alleato o se stesso ottiene +3 danni; il Re perde 2 PF." },
  },
  bestie: {
    pawn: { name: "Mostro aberrante", hp: 5, atk: "Egida aberrante", dice: [3, 2], range: "In mischia: diagonale in avanti",
      ability: "Nessuna abilità. Se raggiunge l'altro lato della scacchiera, la fazione ottiene +1 danni a ogni attacco (cumulabile)." },
    rook: { name: "Torre bestiale", hp: 6, atk: "Specchio del caos", dice: null, range: "Variabile: sempre in linea verticale o orizzontale",
      ability: "<b>Inizio partita (Specchio del caos):</b> sceglie arma e abilità di un alleato e le usa per tutta la partita, colpendo però sempre per linee verticali o orizzontali secondo il raggio d'azione. Uguale per entrambe le Torri." },
    knight: { name: "Bestia rituale", hp: 6, atk: "Folli artigli", dice: [2, 4], range: "In mischia: salta a L come il cavallo e attacca solo atterrando sulla casella della preda",
      ability: "<b>Passiva:</b> si muove a L come il cavallo degli scacchi, ma attacca <b>solo se atterra sulla casella di un avversario</b>, avvinghiandosi a lui: niente doppio salto, e se atterra su una casella vuota in quel turno non attacca. Se è già avvinghiata a una preda può colpirla di nuovo senza muoversi. Quando colpisce afferra l'avversario: nel turno successivo la pedina afferrata può solo scappare sganciandosi — <b>ma se scappa, in quel turno non può attaccare</b> — oppure il suo giocatore può far agire un altro pezzo. Se resta afferrata, subisce 1 danno a fine del suo turno." },
    bishop: { name: "Assalitore bestiale", hp: 6, atk: "Fendenti infuocati", dice: null, fixed: 2, range: "A distanza: in diagonale, su tutta la linea di visuale",
      ability: "<b>Passiva:</b> fa sempre 2 danni e colpisce tutte le pedine di ogni casella in diagonale, alleati compresi (fuoco amico). Se sulla linea incontra una pedina protetta dallo scudo della Guardia nera, i colpi si bloccano sullo scudo: la linea si ferma lì e chi sta dietro è salvo." },
    queen: { name: "Signora dei mostri", hp: 6, atk: "Fuoco del caos", dice: [2, 4], range: "In mischia: un avversario intorno a sé",
      ability: "<b>Passiva:</b> finché tutti i Mostri aberranti sono sul campo di battaglia, è immune a danni e abilità." },
    king: { name: "Re agghiacciante", hp: 10, atk: "Decapitatore", dice: [2, 6], range: "In mischia: un avversario intorno a sé",
      ability: "<b>Potere del Re</b> (una sola volta, resta fino a fine partita): un alleato crea un legame col Re e condivide i danni con lui finché uno dei due non muore; l'eccesso oltre i PF passa alla pedina legata. Il Re perde 2 PF." },
  },
};

export interface MirrorOption { key: string; label: string; desc: string }
export const MIRROR_OPTIONS: MirrorOption[] = [
  { key: "pawn", label: "Mostro aberrante — Egida aberrante", desc: "3 dadi da 2 in mischia, in linea orizzontale/verticale. Nessuna abilità." },
  { key: "knight", label: "Bestia rituale — Folli artigli", desc: "2 dadi da 4 in mischia in linea: afferra il nemico occupando la sua casella (può solo scappare senza attaccare quel turno, o far agire un altro pezzo; se resta afferrato, 1 danno a fine del suo turno)." },
  { key: "bishop", label: "Assalitore bestiale — Fendenti infuocati", desc: "Sempre 2 danni a distanza: colpisce tutte le pedine sulla linea orizzontale o verticale, fuoco amico compreso. Uno scudo della Guardia nera blocca la linea: chi sta dietro è salvo." },
  { key: "queen", label: "Signora dei mostri — Fuoco del caos", desc: "2 dadi da 4 in mischia in linea. Immune a danni e abilità finché tutti i Mostri aberranti sono vivi." },
  { key: "king", label: "Re agghiacciante — Decapitatore", desc: "2 dadi da 6 in mischia in linea: l'arma più pesante (il Potere del Re non si copia)." },
  { key: "none", label: "Non attivare lo Specchio", desc: "Le Torri bestiali non potranno attaccare per tutta la partita." },
];

export const FACTION: Record<Faction, { label: string; dir: number }> = {
  oscuri: { label: "Oscuri", dir: -1 },
  bestie: { label: "Bestie del Caos", dir: 1 },
};
export function other(f: Faction): Faction { return f === "oscuri" ? "bestie" : "oscuri"; }

export interface Piece {
  id: number; faction: Faction; type: PieceType; r: number; c: number;
  hp: number; maxHp: number; alive: boolean; moved: boolean; variant: number;
  trapped: boolean; grabbedBy: number | null; grabbing: number | null;
  /** Appena sganciata dalla presa in questo turno: non può attaccare fino al turno successivo. */
  escapedGrab: boolean;
  shieldBy: number | null; shieldTarget: number | null;
  bonusDmg: number; crowned: boolean; label: string;
}

export interface LogEntry { html: string; cls: string }
export interface DiceInfo {
  faces: number[]; sides: number; fixed: boolean;
  label: string; total: number; bonus: number; seq: number;
}
export interface GameEvent { seq: number; sfx: string[]; dice: DiceInfo | null }

export interface GameState {
  pieces: Piece[];
  phase: Phase;
  turn: Faction | null;
  first: Faction | null;
  round: number;
  mirror: string | null;
  names: Record<Faction, string>;
  timerOn: boolean;
  deadline: number | null;
  movedId: number | null;
  castleIds: number[] | null;
  attackerId: number | null;
  attacked: boolean;
  guardiaUsed: Record<string, boolean>;
  kingPowerUsed: Record<Faction, boolean>;
  linkAllyId: number | null;
  pawnBonus: Record<Faction, number>;
  lastMove: { from: { r: number; c: number }; to: { r: number; c: number } } | null;
  winner: Faction | null;
  abilitiesUsedThisTurn: boolean;
  roll: { oscuri: number; bestie: number } | null;
  log: LogEntry[];
  undo: { pieces: Piece[]; pawnBonus: Record<Faction, number>; lastMove: GameState["lastMove"] } | null;
  lastEvent: GameEvent | null;
  seq: number;
}

export function freshState(names: Record<Faction, string>, timerOn: boolean): GameState {
  const S: GameState = {
    pieces: [], phase: "setup-roll", turn: null, first: null, round: 1, mirror: null,
    names, timerOn, deadline: null,
    movedId: null, castleIds: null, attackerId: null, attacked: false,
    guardiaUsed: {}, kingPowerUsed: { oscuri: false, bestie: false }, linkAllyId: null,
    pawnBonus: { oscuri: 0, bestie: 0 }, lastMove: null, winner: null,
    abilitiesUsedThisTurn: false, roll: null, log: [], undo: null, lastEvent: null, seq: 0,
  };
  setupPieces(S);
  pushLog(S, "⚔️ Le fazioni si schierano: <b>Oscuri</b> contro <b>Bestie del Caos</b>. Che vinca chi abbatte il Re nemico!", "sys");
  return S;
}

export function setupPieces(S: GameState): void {
  S.pieces = [];
  let id = 0;
  const back: PieceType[] = ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"];
  (["bestie", "oscuri"] as Faction[]).forEach((f) => {
    const backRow = f === "bestie" ? 0 : 7;
    const pawnRow = f === "bestie" ? 1 : 6;
    back.forEach((t, c) => { S.pieces.push(mkPiece(S, id++, f, t, backRow, c)); });
    for (let c = 0; c < 8; c++) S.pieces.push(mkPiece(S, id++, f, "pawn", pawnRow, c));
  });
}

export function mkPiece(S: GameState, id: number, f: Faction, t: PieceType, r: number, c: number): Piece {
  const d = DEFS[f][t];
  const variant = S.pieces.filter((q) => q.faction === f && q.type === t).length;
  return {
    id, faction: f, type: t, r, c, hp: d.hp, maxHp: d.hp, alive: true, moved: false, variant,
    trapped: false, grabbedBy: null, grabbing: null, escapedGrab: false, shieldBy: null, shieldTarget: null,
    bonusDmg: 0, crowned: false, label: d.name,
  };
}

export function piece(S: GameState, id: number): Piece | undefined { return S.pieces[id]; }
export function alivePieces(S: GameState, f?: Faction): Piece[] {
  return S.pieces.filter((p) => p.alive && (!f || p.faction === f));
}
export function at(S: GameState, r: number, c: number): Piece[] {
  return alivePieces(S).filter((p) => p.r === r && p.c === c);
}
export function inB(r: number, c: number): boolean { return r >= 0 && r < 8 && c >= 0 && c < 8; }
export function sqName(r: number, c: number): string { return ("abcdefgh"[c] ?? "?") + (8 - r); }
export function def(p: Piece): PieceDef { return DEFS[p.faction][p.type]; }
export function playerName(S: GameState, f: Faction): string { return S.names[f] || FACTION[f].label; }
/** Escape per i nomi giocatore incorporati nell'HTML della cronaca condivisa. */
export function escHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function logName(S: GameState, f: Faction): string { return escHtml(playerName(S, f)); }

export function pushLog(S: GameState, html: string, cls = ""): void {
  S.log.unshift({ html, cls });
  if (S.log.length > 60) S.log.length = 60;
}

/* ---------- Immunità ---------- */
export function allMostriAlive(S: GameState): boolean {
  return S.pieces.filter((p) => p.faction === "bestie" && p.type === "pawn").every((p) => p.alive);
}
/** La pedina indossa lo scudo attivo di una Guardia nera viva. */
export function hasShield(S: GameState, p: Piece): boolean {
  if (p.shieldBy === null) return false;
  const g = piece(S, p.shieldBy);
  return !!g && g.alive;
}
export function isImmune(S: GameState, p: Piece): string | null {
  if (hasShield(S, p)) return "scudo della Guardia nera";
  if (p.faction === "bestie" && p.type === "queen" && allMostriAlive(S)) return "immunità della Signora dei mostri";
  if (p.faction === "bestie" && p.type === "rook" && S.mirror === "queen" && allMostriAlive(S)) return "immunità copiata dalla Signora dei mostri";
  return null;
}
function refreshShields(S: GameState): void {
  alivePieces(S, "oscuri").filter((p) => p.type === "bishop" && p.shieldTarget !== null).forEach((g) => {
    const t = piece(S, g.shieldTarget as number);
    if (!t || !t.alive || Math.max(Math.abs(t.r - g.r), Math.abs(t.c - g.c)) > 1) {
      if (t && t.shieldBy === g.id) t.shieldBy = null;
      g.shieldTarget = null;
      if (t && t.alive) pushLog(S, "🛡️ Lo scudo su <b>" + t.label + "</b> si dissolve: la Guardia nera non è più accanto a lui.", "o");
    }
  });
}

/* ---------- Movimento ---------- */
export interface Move { r: number; c: number; castle?: { rookId: number; rookDestC: number } }
export function movesFor(S: GameState, p: Piece): Move[] {
  if (!p.alive || p.trapped) return [];
  let res: Move[] = [];
  const dir = FACTION[p.faction].dir;
  const empty = (r: number, c: number) => inB(r, c) && at(S, r, c).length === 0;
  const add = (r: number, c: number, extra?: Partial<Move>) => { res.push({ r, c, ...extra }); };
  if (p.type === "pawn") {
    if (empty(p.r + dir, p.c)) {
      add(p.r + dir, p.c);
      if (!p.moved && empty(p.r + 2 * dir, p.c)) add(p.r + 2 * dir, p.c);
    }
  } else if (p.type === "knight") {
    [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]].forEach((d) => {
      const dr = d[0] as number, dc = d[1] as number;
      const r = p.r + dr, c = p.c + dc;
      if (!inB(r, c)) return;
      const occ = at(S, r, c);
      if (occ.length === 0) add(r, c);
      // La Bestia rituale può atterrare sulla casella di un avversario:
      // è così che attacca, avvinghiandosi alla preda (niente doppio salto).
      else if (p.faction === "bestie" && occ.every((q) => q.faction !== p.faction)) add(r, c);
    });
  } else if (p.type === "king") {
    let steps = 1;
    if (p.faction === "oscuri" && alivePieces(S, "oscuri").some((q) => q.type === "queen")) steps = 2;
    const seen = new Set<string>([p.r + "," + p.c]);
    let frontier = [{ r: p.r, c: p.c }];
    for (let s = 0; s < steps; s++) {
      const next: { r: number; c: number }[] = [];
      frontier.forEach((cur) => {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const r = cur.r + dr, c = cur.c + dc;
          if (empty(r, c) && !seen.has(r + "," + c)) { seen.add(r + "," + c); add(r, c); next.push({ r, c }); }
        }
      });
      frontier = next;
    }
    if (!p.moved && p.c === 4) {
      [[7, 6, 5], [0, 2, 3]].forEach((cfg) => {
        const rookCol = cfg[0] as number, kingDest = cfg[1] as number, rookDest = cfg[2] as number;
        const rooks = at(S, p.r, rookCol).filter((q) => q.faction === p.faction && q.type === "rook" && !q.moved);
        if (!rooks.length) return;
        const lo = Math.min(p.c, rookCol) + 1, hi = Math.max(p.c, rookCol) - 1;
        let clear = true;
        for (let c = lo; c <= hi; c++) if (at(S, p.r, c).length) clear = false;
        if (!clear) return;
        res = res.filter((m) => !(m.r === p.r && m.c === kingDest));
        add(p.r, kingDest, { castle: { rookId: (rooks[0] as Piece).id, rookDestC: rookDest } });
      });
    }
  } else {
    let dirs: number[][] = [];
    if (p.type === "rook" || p.type === "queen") dirs = dirs.concat([[-1, 0], [1, 0], [0, -1], [0, 1]]);
    if (p.type === "bishop" || p.type === "queen") dirs = dirs.concat([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
    dirs.forEach((d) => {
      const dr = d[0] as number, dc = d[1] as number;
      let r = p.r + dr, c = p.c + dc;
      while (inB(r, c)) {
        const occ = at(S, r, c);
        if (occ.length === 0) add(r, c);
        else {
          if (p.faction === "oscuri" && p.type === "rook" && occ.every((q) => q.faction === p.faction)) {
            if (empty(r + dr, c + dc)) add(r + dr, c + dc);
          }
          break;
        }
        r += dr; c += dc;
      }
    });
  }
  return res;
}

/* ---------- Attacco ---------- */
export interface AttackSpec {
  dice: [number, number] | null; fixed: number | null; kind: string; atkName: string;
}
export function attackSpec(S: GameState, p: Piece): AttackSpec | null {
  const d = def(p);
  if (p.faction === "bestie" && p.type === "rook") {
    if (!S.mirror || S.mirror === "none") return null;
    const src = DEFS.bestie[S.mirror as PieceType];
    const kind = S.mirror === "bishop" ? "line-orth" : S.mirror === "knight" ? "grab-orth" : "orth-adj";
    return { dice: src.dice || null, fixed: src.fixed || null, kind, atkName: src.atk + " (Specchio del caos)" };
  }
  let kind: string;
  if (p.type === "pawn") kind = "pawn-diag";
  else if (p.type === "rook") kind = "orth-adj";
  else if (p.type === "knight") kind = p.faction === "oscuri" ? "knight-ranged" : "knight-grab";
  else if (p.type === "bishop") kind = p.faction === "oscuri" ? "diag-adj" : "line-diag";
  else kind = "around";
  return { dice: d.dice || null, fixed: d.fixed || null, kind, atkName: d.atk };
}

export interface AttackOption {
  r: number; c: number; targetId?: number; kind: "piece" | "line"; dir?: [number, number];
}
export function attackOptions(S: GameState, p: Piece): AttackOption[] {
  // Chi è afferrato non attacca; chi si è appena sganciato scappando
  // non attacca in quel turno (torna a poterlo fare dal turno dopo).
  if (!p.alive || p.trapped || p.grabbedBy !== null || p.escapedGrab) return [];
  const spec = attackSpec(S, p);
  if (!spec) return [];
  const res: AttackOption[] = [];
  const dir = FACTION[p.faction].dir;
  const enemyAt = (r: number, c: number) => at(S, r, c).filter((q) => q.faction !== p.faction);
  const addPiece = (q: Piece) => { res.push({ r: q.r, c: q.c, targetId: q.id, kind: "piece" }); };
  const adj = (dirs: number[][]) => dirs.forEach((d) => {
    const dr = d[0] as number, dc = d[1] as number;
    if (inB(p.r + dr, p.c + dc)) enemyAt(p.r + dr, p.c + dc).forEach(addPiece);
  });
  if (spec.kind === "pawn-diag") {
    [-1, 1].forEach((dc) => { if (inB(p.r + dir, p.c + dc)) enemyAt(p.r + dir, p.c + dc).forEach(addPiece); });
  } else if (spec.kind === "orth-adj" || spec.kind === "grab-orth") {
    adj([[-1, 0], [1, 0], [0, -1], [0, 1]]);
  } else if (spec.kind === "diag-adj") {
    adj([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
  } else if (spec.kind === "around") {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      if (inB(p.r + dr, p.c + dc)) enemyAt(p.r + dr, p.c + dc).forEach(addPiece);
    }
  } else if (spec.kind === "knight-ranged") {
    adj([[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]);
  } else if (spec.kind === "knight-grab") {
    // Bestia rituale: colpisce solo la preda sulla sua stessa casella,
    // cioè quella su cui è atterrata col salto a L (o a cui è già avvinghiata).
    enemyAt(p.r, p.c).forEach(addPiece);
  } else if (spec.kind === "line-diag" || spec.kind === "line-orth") {
    const dirs: [number, number][] = spec.kind === "line-diag"
      ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
      : [[-1, 0], [1, 0], [0, -1], [0, 1]];
    dirs.forEach((d) => {
      const squares: { r: number; c: number }[] = [];
      let r = p.r + d[0], c = p.c + d[1], has = false;
      while (inB(r, c)) {
        squares.push({ r, c });
        const occ = at(S, r, c);
        if (occ.length) has = true;
        // Lo scudo della Guardia nera blocca la linea: le caselle dietro
        // la pedina scudata non sono bersagliabili da questo attacco.
        if (occ.some((q) => hasShield(S, q))) break;
        r += d[0]; c += d[1];
      }
      if (has) squares.forEach((sq) => { res.push({ r: sq.r, c: sq.c, kind: "line", dir: d }); });
    });
  }
  // Chi combatte in mischia può colpire anche un nemico sulla propria
  // casella (es. la Bestia rituale atterrata addosso senza avvinghiarsi
  // perché il bersaglio era immune: la preda resta libera di reagire).
  if (["pawn-diag", "orth-adj", "diag-adj", "around", "grab-orth"].includes(spec.kind)) {
    enemyAt(p.r, p.c).forEach(addPiece);
  }
  return res;
}

/**
 * Pedine colpite da un attacco in linea (Assalitore bestiale, o Torre
 * bestiale che lo copia con lo Specchio): tutte quelle sulla linea,
 * alleati compresi, ma la linea si ferma sulla prima casella con una
 * pedina protetta dallo scudo della Guardia nera — i colpi non
 * perforano lo scudo e chi sta dietro la pedina scudata è salvo.
 */
export function lineTargets(S: GameState, p: Piece, d: [number, number]): Piece[] {
  const res: Piece[] = [];
  let r = p.r + d[0], c = p.c + d[1];
  while (inB(r, c)) {
    const occ = at(S, r, c);
    occ.forEach((q) => res.push(q));
    if (occ.some((q) => hasShield(S, q))) break;
    r += d[0]; c += d[1];
  }
  return res;
}

/* ---------- Danni e morte ---------- */
interface Fx { sfx: string[] }
function killPiece(S: GameState, p: Piece, fx: Fx): void {
  p.alive = false; p.hp = 0;
  if (p.shieldBy !== null) { const g = piece(S, p.shieldBy); if (g && g.shieldTarget === p.id) g.shieldTarget = null; p.shieldBy = null; }
  if (p.shieldTarget !== null) { const t = piece(S, p.shieldTarget); if (t && t.shieldBy === p.id) t.shieldBy = null; p.shieldTarget = null; }
  if (p.grabbing !== null) { const prey = piece(S, p.grabbing); if (prey && prey.grabbedBy === p.id) prey.grabbedBy = null; p.grabbing = null; }
  if (p.grabbedBy !== null) { const b = piece(S, p.grabbedBy); if (b && b.grabbing === p.id) b.grabbing = null; p.grabbedBy = null; }
  if (S.linkAllyId === p.id) S.linkAllyId = null;
  pushLog(S, "💀 <b>" + p.label + "</b> (" + FACTION[p.faction].label + ") cade sul campo di battaglia!", p.faction === "oscuri" ? "o" : "b");
  fx.sfx.push(p.type === "king" ? "king-death" : "death");
  if (p.type === "king" && !S.winner) { S.winner = other(p.faction); S.phase = "over"; S.deadline = null; }
}

export function applyDamage(S: GameState, target: Piece, amount: number, sourceLabel: string, fx: Fx): { dealt: number; immune: boolean } {
  const imm = isImmune(S, target);
  if (imm) {
    pushLog(S, "✨ <b>" + target.label + "</b> è immune (" + imm + "): nessun danno da " + sourceLabel + ".");
    fx.sfx.push("immune");
    return { dealt: 0, immune: true };
  }
  let linkPartner: Piece | null = null;
  if (target.faction === "bestie" && S.linkAllyId !== null) {
    const king = alivePieces(S, "bestie").find((q) => q.type === "king");
    const ally = piece(S, S.linkAllyId);
    if (king && ally && ally.alive) {
      if (target.id === ally.id) linkPartner = king;
      else if (target.id === king.id) linkPartner = ally;
    }
  }
  if (linkPartner && amount > target.hp) {
    const overflow = amount - target.hp;
    pushLog(S, "🔗 Il legame si spezza: <b>" + target.label + "</b> assorbe " + target.hp + " danni e cade, <b>" + overflow + "</b> danni in eccesso passano a <b>" + linkPartner.label + "</b>.");
    S.linkAllyId = null;
    target.hp = 0;
    killPiece(S, target, fx);
    if (linkPartner.alive) {
      const imm2 = isImmune(S, linkPartner);
      if (imm2) pushLog(S, "✨ <b>" + linkPartner.label + "</b> è immune (" + imm2 + "): l'eccesso si dissolve.");
      else {
        linkPartner.hp -= overflow;
        pushLog(S, "💥 <b>" + linkPartner.label + "</b> scende a " + Math.max(0, linkPartner.hp) + " PF.");
        if (linkPartner.hp <= 0) killPiece(S, linkPartner, fx);
      }
    }
    return { dealt: amount, immune: false };
  }
  target.hp -= amount;
  fx.sfx.push("hit");
  pushLog(S, "💥 <b>" + target.label + "</b> subisce <b>" + amount + "</b> danni da " + sourceLabel + " → " + Math.max(0, target.hp) + " PF.");
  if (target.hp <= 0) killPiece(S, target, fx);
  return { dealt: amount, immune: false };
}

function kingPaysCost(S: GameState, f: Faction, fx: Fx): void {
  const king = alivePieces(S, f).find((q) => q.type === "king");
  if (!king) return;
  king.hp -= 2;
  pushLog(S, "👑 <b>" + king.label + "</b> paga il prezzo del potere: −2 PF → " + Math.max(0, king.hp) + " PF.", f === "oscuri" ? "o" : "b");
  if (king.hp <= 0) killPiece(S, king, fx);
}

export function badges(S: GameState, p: Piece): string[] {
  const b: string[] = [];
  if (p.shieldBy !== null) b.push("🛡️");
  if (p.trapped) b.push("⛓️");
  if (p.grabbedBy !== null) b.push("✊");
  if (S.linkAllyId === p.id || (p.faction === "bestie" && p.type === "king" && S.linkAllyId !== null)) b.push("🔗");
  if (p.crowned) b.push("👑");
  return b;
}

/* ---------- Azioni di gioco ---------- */
export type GameAction =
  | { type: "rollFirst" }
  | { type: "mirror"; key: string }
  | { type: "move"; pieceId: number; r: number; c: number }
  | { type: "skipMove" }
  | { type: "backToMove" }
  | { type: "undoMove" }
  | { type: "chooseAttacker"; pieceId: number }
  | { type: "attack"; r: number; c: number }
  | { type: "shield"; guardiaId: number; targetId: number }
  | { type: "shieldRemove"; guardiaId: number }
  | { type: "kingPower"; targetId: number }
  | { type: "endTurn" }
  | { type: "timeout" }
  | { type: "resign" }
  | { type: "rematch" };

export interface ApplyResult { ok: boolean; error?: string }

function rollDie(sides: number): number { return 1 + Math.floor(Math.random() * sides); }

function startTurnTimer(S: GameState): void {
  S.deadline = S.timerOn && (S.phase === "move" || S.phase === "action") ? Date.now() + 60_000 : null;
}

function doMove(S: GameState, p: Piece, m: Move, fx: Fx): void {
  S.undo = {
    pieces: JSON.parse(JSON.stringify(S.pieces)) as Piece[],
    pawnBonus: { ...S.pawnBonus },
    lastMove: S.lastMove ? JSON.parse(JSON.stringify(S.lastMove)) : null,
  };
  const from = { r: p.r, c: p.c };
  if (p.grabbing !== null) {
    const prey = piece(S, p.grabbing);
    if (prey && prey.grabbedBy === p.id) prey.grabbedBy = null;
    p.grabbing = null;
    if (prey) pushLog(S, "✊ <b>" + p.label + "</b> lascia la presa su " + prey.label + ".");
  }
  if (p.grabbedBy !== null) {
    const b = piece(S, p.grabbedBy);
    if (b && b.grabbing === p.id) b.grabbing = null;
    p.grabbedBy = null;
    // Scappare è la sua azione del turno: niente attacco fino al turno dopo.
    p.escapedGrab = true;
    pushLog(S, "✊ <b>" + p.label + "</b> si sgancia dalla presa e scappa: in questo turno non può attaccare.");
  }
  const preyAtDest = p.faction === "bestie" && p.type === "knight"
    ? at(S, m.r, m.c).filter((q) => q.faction !== p.faction)
    : [];
  p.r = m.r; p.c = m.c; p.moved = true;
  S.lastMove = { from, to: { r: m.r, c: m.c } };
  S.movedId = p.id; S.attackerId = p.id; S.castleIds = null;
  if (preyAtDest.length) {
    pushLog(S, "🔥✊ <b>" + p.label + "</b> salta a L " + sqName(from.r, from.c) + " → " + sqName(m.r, m.c) + " e atterra su <b>" + (preyAtDest[0] as Piece).label + "</b>: ora può avvinghiarsi e colpire con i Folli artigli.", "b");
  } else {
    pushLog(S, (p.faction === "oscuri" ? "🌑" : "🔥") + " <b>" + p.label + "</b> si muove " + sqName(from.r, from.c) + " → " + sqName(m.r, m.c) + ".", p.faction === "oscuri" ? "o" : "b");
  }
  if (m.castle) {
    const rook = piece(S, m.castle.rookId);
    if (rook) {
      rook.c = m.castle.rookDestC; rook.moved = true;
      S.castleIds = [p.id, rook.id];
      pushLog(S, "🏰 <b>Arrocco!</b> " + rook.label + " si sposta in " + sqName(rook.r, rook.c) + ". Potrà attaccare il Re oppure la Torre.", p.faction === "oscuri" ? "o" : "b");
    }
  }
  if (p.type === "pawn" && !p.crowned && ((p.faction === "oscuri" && p.r === 0) || (p.faction === "bestie" && p.r === 7))) {
    p.crowned = true; S.pawnBonus[p.faction] += 1;
    pushLog(S, "👑 <b>" + p.label + "</b> raggiunge l'altro lato della scacchiera! La fazione ottiene <b>+1 danni</b> a ogni attacco (totale +" + S.pawnBonus[p.faction] + ").", p.faction === "oscuri" ? "o" : "b");
    fx.sfx.push("crown");
  }
  refreshShields(S);
  S.phase = "action";
  fx.sfx.push(m.castle ? "castle" : "move");
}

function doAttack(S: GameState, attacker: Piece, opt: AttackOption, fx: Fx): DiceInfo | null {
  const spec = attackSpec(S, attacker);
  if (!spec) return null;
  const bonus = S.pawnBonus[attacker.faction] + attacker.bonusDmg;
  pushLog(S, (attacker.faction === "oscuri" ? "🌑" : "🔥") + " <b>" + attacker.label + "</b> usa <b>" + spec.atkName + "</b>!", attacker.faction === "oscuri" ? "o" : "b");
  fx.sfx.push(
    spec.kind === "line-diag" || spec.kind === "line-orth" ? "fire"
    : spec.kind === "knight-ranged" ? "magic"
    : spec.kind === "knight-grab" || spec.kind === "grab-orth" ? "grab"
    : "slash",
  );
  let faces: number[], sum: number, sides: number;
  if (spec.fixed) { faces = [spec.fixed]; sum = spec.fixed; sides = 0; }
  else {
    const [n, sd] = spec.dice as [number, number];
    sides = sd;
    faces = Array.from({ length: n }, () => rollDie(sd));
    sum = faces.reduce((a, b) => a + b, 0);
  }
  const total = sum + bonus;
  if (bonus) pushLog(S, "🎲 Dadi: " + faces.join(" + ") + " = " + sum + ", più <b>+" + bonus + " bonus</b> → <b>" + total + " danni</b>.");
  else if (!spec.fixed) pushLog(S, "🎲 Dadi: " + faces.join(" + ") + " = <b>" + total + " danni</b>.");
  else pushLog(S, "🔥 Danno fisso: <b>" + total + "</b>.");
  fx.sfx.push("dice", "dice-land");
  if (opt.kind === "line" && opt.dir) {
    const targets = lineTargets(S, attacker, opt.dir).slice();
    const shielded = targets.find((t) => hasShield(S, t));
    // C'è qualcuno dietro la pedina scudata, salvato dallo scudo?
    let behindShield = false;
    if (shielded) {
      let r = shielded.r + opt.dir[0], c = shielded.c + opt.dir[1];
      while (inB(r, c) && !behindShield) {
        if (at(S, r, c).length) behindShield = true;
        r += opt.dir[0]; c += opt.dir[1];
      }
    }
    targets.forEach((t) => {
      if (t.alive) applyDamage(S, t, total, spec.atkName, fx);
    });
    if (shielded && behindShield) {
      pushLog(S, "🛡️ I colpi si bloccano sullo scudo di <b>" + shielded.label + "</b>: la linea non perfora e chi sta dietro di lui è salvo.", "o");
    }
  } else if (opt.targetId !== undefined) {
    const target = piece(S, opt.targetId);
    if (target && target.alive) {
      const res = applyDamage(S, target, total, spec.atkName, fx);
      if (res.immune && spec.kind === "knight-grab") {
        pushLog(S, "✊ <b>" + attacker.label + "</b> è atterrata su <b>" + target.label + "</b>, ma è immune: non riesce ad avvinghiarsi e la preda resta libera.");
      }
      if (!res.immune) {
        if (spec.kind === "knight-ranged" && target.alive) {
          target.trapped = true;
          fx.sfx.push("trap");
          pushLog(S, "⛓️ <b>" + target.label + "</b> è intrappolato dalla Freccia magica: nel suo turno non potrà muoversi né attaccare.");
        }
        if (spec.kind === "knight-grab" || spec.kind === "grab-orth") {
          if (attacker.grabbing !== null && attacker.grabbing !== target.id) {
            const old = piece(S, attacker.grabbing);
            if (old && old.grabbedBy === attacker.id) old.grabbedBy = null;
            attacker.grabbing = null;
          }
          attacker.r = target.r; attacker.c = target.c; attacker.moved = true;
          S.lastMove = { from: S.lastMove ? S.lastMove.from : { r: attacker.r, c: attacker.c }, to: { r: target.r, c: target.c } };
          if (target.alive) {
            target.grabbedBy = attacker.id; attacker.grabbing = target.id;
            fx.sfx.push("grab");
            pushLog(S, "✊ <b>" + attacker.label + "</b> afferra <b>" + target.label + "</b>: nel suo turno potrà solo scappare (senza attaccare in quel turno) o far agire un altro pezzo; se resta afferrato, subirà 1 danno a fine del suo turno.");
          } else {
            pushLog(S, "✊ <b>" + attacker.label + "</b> occupa la casella della preda caduta.");
          }
        }
      }
    }
  }
  S.attacked = true;
  refreshShields(S);
  return {
    faces, sides, fixed: !!spec.fixed,
    label: spec.fixed ? "danno base" : (spec.dice as [number, number])[0] + "d" + sides,
    total: sum, bonus, seq: S.seq + 1,
  };
}

function endTurn(S: GameState, auto: boolean, fx: Fx): void {
  if (!S.turn) return;
  const cur = S.turn;
  if (auto) pushLog(S, "⏳ La clessidra è scaduta: il turno passa automaticamente.", "sys");
  alivePieces(S, cur).filter((p) => p.grabbedBy !== null).slice().forEach((p) => {
    if (!p.alive) return;
    pushLog(S, "✊ La presa si stringe su <b>" + p.label + "</b>: 1 danno a fine round.");
    applyDamage(S, p, 1, "la presa della Bestia rituale", fx);
  });
  if (S.phase === "over") { fx.sfx.push("win"); return; }
  alivePieces(S, cur).forEach((p) => {
    if (p.trapped) { p.trapped = false; pushLog(S, "⛓️ <b>" + p.label + "</b> si libera dalla Freccia magica."); }
    // Il divieto di attacco di chi è scappato vale solo per quel turno.
    p.escapedGrab = false;
  });
  S.turn = other(cur);
  if (S.turn === S.first) S.round++;
  S.phase = "move"; S.movedId = null; S.castleIds = null; S.attackerId = null; S.attacked = false;
  S.guardiaUsed = {}; S.abilitiesUsedThisTurn = false; S.undo = null;
  refreshShields(S);
  pushLog(S, "— Turno di <b>" + logName(S, S.turn) + "</b> (" + FACTION[S.turn].label + "), round " + S.round + " —", "sys");
  fx.sfx.push("turn:" + S.turn);
  startTurnTimer(S);
}

/**
 * Applica un'azione di `actor` allo stato (mutandolo).
 * Ritorna ok=false con messaggio se l'azione non è legale: in quel caso
 * lo stato NON va salvato dal chiamante (lavorare su una copia).
 */
export function applyGameAction(S: GameState, actor: Faction, action: GameAction): ApplyResult {
  const fx: Fx = { sfx: [] };
  let dice: DiceInfo | null = null;
  const fail = (error: string): ApplyResult => ({ ok: false, error });
  const myTurn = S.turn === actor && (S.phase === "move" || S.phase === "action");

  switch (action.type) {
    case "rollFirst": {
      if (S.phase !== "setup-roll") return fail("Il dado iniziale è già stato tirato.");
      const a = rollDie(6), b = rollDie(6);
      S.roll = { oscuri: a, bestie: b };
      fx.sfx.push("dice", "dice-land");
      if (a === b) {
        pushLog(S, "🎲 Dado iniziale: " + a + " contro " + b + " — pareggio, si ritira.", "sys");
      } else {
        S.first = a > b ? "oscuri" : "bestie";
        S.turn = S.first;
        S.phase = "setup-mirror";
        pushLog(S, "🎲 Dado iniziale: Oscuri " + a + ", Bestie " + b + ". Prima mossa a <b>" + logName(S, S.first) + "</b> (" + FACTION[S.first].label + ").", "sys");
        fx.sfx.push("success");
      }
      break;
    }
    case "mirror": {
      if (S.phase !== "setup-mirror") return fail("Lo Specchio del Caos si sceglie solo in preparazione.");
      if (actor !== "bestie") return fail("Lo Specchio del Caos lo sceglie il giocatore delle Bestie.");
      if (!MIRROR_OPTIONS.some((o) => o.key === action.key)) return fail("Scelta dello Specchio non valida.");
      S.mirror = action.key;
      if (action.key === "none") {
        pushLog(S, "🪞 Le Bestie <b>non attivano</b> lo Specchio del Caos: le Torri bestiali non attaccheranno.", "b");
        fx.sfx.push("turn:" + (S.turn as Faction));
      } else {
        const src = DEFS.bestie[action.key as PieceType];
        pushLog(S, "🪞 <b>Specchio del Caos</b>: le Torri bestiali copiano <b>" + src.name + "</b> — " + src.atk + ", sempre in linea orizzontale/verticale.", "b");
        fx.sfx.push("mirror");
      }
      S.phase = "move";
      pushLog(S, "— Turno di <b>" + logName(S, S.turn as Faction) + "</b> (" + FACTION[S.turn as Faction].label + "), round 1 —", "sys");
      startTurnTimer(S);
      break;
    }
    case "move": {
      if (!myTurn || S.phase !== "move") return fail("Non è il tuo momento di muoverti.");
      const p = piece(S, action.pieceId);
      if (!p || !p.alive || p.faction !== actor) return fail("Pedina non valida.");
      const m = movesFor(S, p).find((mv) => mv.r === action.r && mv.c === action.c);
      if (!m) return fail("Mossa non consentita per questa pedina.");
      doMove(S, p, m, fx);
      break;
    }
    case "skipMove": {
      if (!myTurn || S.phase !== "move") return fail("Non puoi saltare il movimento ora.");
      S.phase = "action"; S.attackerId = null;
      fx.sfx.push("click");
      break;
    }
    case "backToMove": {
      if (!myTurn || S.phase !== "action" || S.movedId !== null || S.attacked || S.abilitiesUsedThisTurn)
        return fail("Non puoi più tornare al movimento.");
      S.phase = "move";
      fx.sfx.push("click");
      break;
    }
    case "undoMove": {
      if (!myTurn || S.phase !== "action" || S.movedId === null || S.attacked || S.abilitiesUsedThisTurn || !S.undo)
        return fail("Il movimento non si può più annullare.");
      S.pieces = S.undo.pieces;
      S.pawnBonus = S.undo.pawnBonus;
      S.lastMove = S.undo.lastMove;
      S.movedId = null; S.castleIds = null; S.attackerId = null; S.phase = "move"; S.undo = null;
      pushLog(S, "↩ Movimento annullato.");
      fx.sfx.push("click");
      break;
    }
    case "chooseAttacker": {
      if (!myTurn || S.phase !== "action" || S.attacked) return fail("Non puoi scegliere chi attacca ora.");
      const p = piece(S, action.pieceId);
      if (!p || !p.alive || p.faction !== actor) return fail("Pedina non valida.");
      const allowed = S.movedId === null || (S.castleIds !== null && S.castleIds.includes(p.id));
      if (!allowed) return fail("Deve attaccare la pedina che si è mossa.");
      if (p.grabbedBy !== null) return fail(p.label + " è nella presa della Bestia rituale: può solo scappare o lasciar agire un'altra pedina.");
      if (p.escapedGrab) return fail(p.label + " ha appena rotto la presa scappando: in questo turno non può attaccare.");
      S.attackerId = p.id;
      fx.sfx.push("select-" + p.faction);
      break;
    }
    case "attack": {
      if (!myTurn || S.phase !== "action" || S.attacked || S.attackerId === null)
        return fail("Non puoi attaccare ora.");
      const attacker = piece(S, S.attackerId);
      if (!attacker || !attacker.alive || attacker.faction !== actor) return fail("Attaccante non valido.");
      if (attacker.grabbedBy !== null) return fail(attacker.label + " è nella presa della Bestia rituale: può solo scappare o lasciar agire un'altra pedina.");
      if (attacker.escapedGrab) return fail(attacker.label + " ha appena rotto la presa scappando: in questo turno non può attaccare.");
      const opt = attackOptions(S, attacker).find((o) => o.r === action.r && o.c === action.c);
      if (!opt) return fail("Bersaglio fuori portata.");
      dice = doAttack(S, attacker, opt, fx);
      if ((S.phase as Phase) === "over") fx.sfx.push("win");
      break;
    }
    case "shield": {
      if (!myTurn) return fail("Non è il tuo turno.");
      if (actor !== "oscuri") return fail("Solo le Guardie nere donano scudi.");
      const g = piece(S, action.guardiaId);
      const target = piece(S, action.targetId);
      if (!g || !g.alive || g.faction !== "oscuri" || g.type !== "bishop") return fail("Guardia nera non valida.");
      if (!target || !target.alive || target.faction !== "oscuri" || target.id === g.id) return fail("Alleato da proteggere non valido.");
      if (S.guardiaUsed[String(g.id)]) return fail("Questa Guardia ha già assegnato lo scudo in questo turno.");
      if (Math.max(Math.abs(target.r - g.r), Math.abs(target.c - g.c)) !== 1)
        return fail("Lo scudo si dona solo a un alleato adiacente.");
      if (g.shieldTarget !== null && g.shieldTarget !== target.id) {
        const old = piece(S, g.shieldTarget);
        if (old && old.shieldBy === g.id) old.shieldBy = null;
      }
      if (target.shieldBy !== null && target.shieldBy !== g.id) {
        const og = piece(S, target.shieldBy);
        if (og && og.shieldTarget === target.id) og.shieldTarget = null;
      }
      g.shieldTarget = target.id; target.shieldBy = g.id;
      S.guardiaUsed[String(g.id)] = true; S.abilitiesUsedThisTurn = true;
      pushLog(S, "🛡️ La <b>Guardia nera</b> (" + sqName(g.r, g.c) + ") dona lo scudo a <b>" + target.label + "</b>: immune a danni e abilità.", "o");
      fx.sfx.push("shield");
      break;
    }
    case "shieldRemove": {
      if (!myTurn || actor !== "oscuri") return fail("Non puoi rimuovere lo scudo ora.");
      const g = piece(S, action.guardiaId);
      if (!g || !g.alive || g.faction !== "oscuri" || g.type !== "bishop" || g.shieldTarget === null)
        return fail("Nessuno scudo da rimuovere.");
      const t = piece(S, g.shieldTarget);
      if (t) t.shieldBy = null;
      g.shieldTarget = null;
      S.guardiaUsed[String(g.id)] = true; S.abilitiesUsedThisTurn = true;
      pushLog(S, "🛡️ La Guardia nera ritira il suo scudo.", "o");
      fx.sfx.push("click");
      break;
    }
    case "kingPower": {
      if (!myTurn) return fail("Non è il tuo turno.");
      if (S.kingPowerUsed[actor]) return fail("Il Potere del Re è già stato usato.");
      const target = piece(S, action.targetId);
      if (!target || !target.alive || target.faction !== actor) return fail("Pedina non valida.");
      if (actor === "bestie" && target.type === "king") return fail("Il legame va creato con un alleato, non col Re stesso.");
      S.kingPowerUsed[actor] = true; S.abilitiesUsedThisTurn = true;
      if (actor === "oscuri") {
        target.bonusDmg += 3;
        pushLog(S, "👑 <b>Luna urlante</b> benedice <b>" + target.label + "</b>: +3 danni permanenti!", "o");
      } else {
        S.linkAllyId = target.id;
        pushLog(S, "👑🔗 <b>" + target.label + "</b> è ora legato al Re agghiacciante: condivideranno i danni.", "b");
      }
      fx.sfx.push("kingpower:" + actor);
      kingPaysCost(S, actor, fx);
      if (S.phase === "over") fx.sfx.push("win");
      break;
    }
    case "endTurn": {
      if (!myTurn) return fail("Non è il tuo turno.");
      endTurn(S, false, fx);
      break;
    }
    case "timeout": {
      if (S.phase !== "move" && S.phase !== "action") return fail("Nessun turno in corso.");
      if (!S.timerOn || !S.deadline || Date.now() < S.deadline) return fail("La clessidra non è ancora scaduta.");
      endTurn(S, true, fx);
      break;
    }
    case "resign": {
      if (S.phase === "over") return fail("La partita è già finita.");
      S.winner = other(actor);
      S.phase = "over";
      S.deadline = null;
      pushLog(S, "🏳️ <b>" + logName(S, actor) + "</b> (" + FACTION[actor].label + ") si arrende. Vittoria a <b>" + logName(S, S.winner) + "</b>!", "sys");
      fx.sfx.push("win");
      break;
    }
    case "rematch": {
      const fresh = freshState(S.names, S.timerOn);
      fresh.seq = S.seq;
      Object.assign(S, fresh);
      fx.sfx.push("success");
      break;
    }
    default:
      return fail("Azione sconosciuta.");
  }

  S.seq += 1;
  S.lastEvent = { seq: S.seq, sfx: fx.sfx, dice };
  return { ok: true };
}

export function diceText(spec: AttackSpec | null): string {
  if (!spec) return "—";
  if (spec.fixed) return spec.fixed + " danni fissi";
  const d = spec.dice as [number, number];
  return d[0] + "d" + d[1];
}
