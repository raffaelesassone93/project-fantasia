// Motore di gioco di Project Fantàsia — unica fonte delle regole.
// Usato dal server (validazione autorevole + dadi) e dal client
// (evidenziazioni, modalità stesso schermo, tutorial).
// Port fedele dell'implementazione originale (regolamento di Raffo, v1).

export type Faction = "oscuri" | "bestie" | "trono" | "norvaliss";
export const ALL_FACTIONS: Faction[] = ["oscuri", "bestie", "trono", "norvaliss"];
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
    bishop: { name: "Guardia nera", hp: 6, atk: "Fendente potente", dice: [2, 4], range: "In mischia: in diagonale",
      ability: "<b>Attiva:</b> tocca un alleato adiacente (non se stessa) e gli dona uno scudo immune a danni e abilità. Ogni round può cambiare bersaglio, purché resti intorno alla pedina da proteggere." },
    queen: { name: "Regina oscura", hp: 6, atk: "Mietitrice", dice: [2, 4], range: "In mischia: un avversario intorno a sé",
      ability: "<b>Passiva:</b> finché è sul campo di battaglia, il suo Re può fare 2 passi di movimento." },
    king: { name: "Re oscuro", hp: 10, atk: "Luna urlante", dice: [2, 6], range: "In mischia: un avversario intorno a sé",
      ability: "<b>Potere del Re — Luna urlante</b> (una sola volta, resta fino a fine partita): un alleato o se stesso ottiene <b>+3 danni permanenti</b>; il Re perde <b>3 PF</b> (le altre fazioni pagano 2 PF). Se il Re ha 3 PF o meno, il costo lo ucciderebbe." },
  },
  bestie: {
    pawn: { name: "Mostro aberrante", hp: 5, atk: "Egida aberrante", dice: [3, 2], range: "In mischia: diagonale in avanti",
      ability: "Nessuna abilità. Se raggiunge l'altro lato della scacchiera, la fazione ottiene +1 danni a ogni attacco (cumulabile)." },
    rook: { name: "Torre bestiale", hp: 6, atk: "Specchio del caos", dice: null, range: "Variabile: sempre in linea verticale o orizzontale",
      ability: "<b>Inizio partita (Specchio del caos):</b> sceglie l'<b>arma di un alleato</b> e la usa per tutta la partita: <b>copia solo i danni, non le abilità</b> (niente immortalità né -1 danno copiando la Signora dei mostri, niente Potere del Re copiando il Re). Usa la <b>gittata dell'arma copiata, vincolata al suo movimento da Torre</b>: colpisce sempre per linee verticali o orizzontali. Copiando la Bestia rituale attacca come lei: se atterra in linea sulla casella di un nemico lo <b>afferra occupandola</b>, mentre in casella adiacente in linea fa solo i danni, <b>senza afferrare</b>. Uguale per entrambe le Torri." },
    knight: { name: "Bestia rituale", hp: 6, atk: "Folli artigli", dice: [2, 4], range: "Sull'ultima casella della L afferra, occupandola con il nemico; oppure in una casella adiacente intorno a sé, senza afferrare",
      ability: "<b>Passiva:</b> si muove a L come il cavallo degli scacchi e può attaccare <b>atterrando sulla casella di un avversario</b>, avvinghiandosi a lui: niente doppio salto, e la presa scatta solo sull'ultima casella della L. Se è già avvinghiata a una preda può colpirla di nuovo senza muoversi. Quando afferra l'avversario, nel turno successivo la pedina afferrata può solo scappare sganciandosi — <b>ma se scappa, in quel turno non può attaccare</b> — oppure il suo giocatore può far agire un altro pezzo. Se resta afferrata, subisce 1 danno a fine del suo turno. In alternativa può attaccare un avversario in una <b>casella adiacente intorno a sé</b> con 2d4: lì fa solo i danni, <b>non lo afferra</b> e resta dov'è, anche se lo uccide." },
    bishop: { name: "Assalitore bestiale", hp: 6, atk: "Fendenti infuocati", dice: null, fixed: 2, range: "A distanza: in diagonale, su tutta la linea di visuale",
      ability: "<b>Passiva:</b> fa sempre 2 danni e colpisce tutte le pedine di ogni casella in diagonale, alleati compresi (fuoco amico). Se sulla linea incontra una pedina protetta dallo scudo della Guardia nera, i colpi si fermano sullo scudo: la pedina scudata <b>subisce i danni</b> e la linea si ferma lì, chi sta dietro è salvo." },
    queen: { name: "Signora dei mostri", hp: 6, atk: "Fuoco del caos", dice: [2, 4], range: "In mischia: un avversario intorno a sé",
      ability: "<b>Passiva:</b> finché <b>nessun Mostro aberrante è morto</b> è <b>immortale</b> (immune a danni e abilità). Morto il <b>primo Aberrante</b>, subisce <b>1 danno in meno da qualsiasi colpo</b> (un colpo da 1 danno non le fa alcun danno, ustione e presa comprese) finché non muore anche il <b>secondo</b>; da lì in poi subisce <b>danni pieni</b>. La protezione <b>non passa alle Torri bestiali che la copiano con lo Specchio del caos</b>: copiandola prendono solo il Fuoco del caos 2d4." },
    king: { name: "Re agghiacciante", hp: 10, atk: "Decapitatore", dice: [2, 6], range: "In mischia: un avversario intorno a sé",
      ability: "<b>Potere del Re — Legame</b> (una sola volta, resta fino a fine partita): un alleato crea un legame col Re e condivide i danni con lui finché uno dei due non muore; l'eccesso oltre i PF passa alla pedina legata. Il Re perde <b>2 PF</b>." },
  },
  trono: {
    pawn: { name: "Anima inafferrabile", hp: 5, atk: "Lamento dell'anima", dice: [3, 2], range: "In mischia: diagonale in avanti",
      ability: "Nessuna abilità. Se raggiunge l'altro lato della scacchiera, la fazione ottiene +1 danni a ogni attacco (cumulabile)." },
    rook: { name: "Maestro degli inganni", hp: 6, atk: "Esplosione d'aura", dice: [3, 3], range: "In mischia: orizzontale o verticale, non in diagonale",
      ability: "<b>Attiva — Inganno finale:</b> come azione di movimento può scambiarsi di posto con un'<b>Anima inafferrabile</b> alleata, ovunque si trovi. È tutto il suo movimento: niente altri passi prima o dopo. Poi può attaccare normalmente." },
    knight: { name: "Ronan delle fiamme", hp: 6, atk: "Incendio", dice: null, fixed: 2, range: "Abilità: le 3 caselle della L scelta (2 passi in una direzione, poi 1 di lato)",
      ability: "<b>Attiva — Incendio:</b> se Ronan si muove, poi può attaccare con Incendio dalla nuova casella; se invece attacca prima di muoversi, in quel turno <b>non può più muoversi</b> (né lui né un'altra pedina). L'attacco non colpisce una sola pedina nel raggio d'azione: colpisce <b>tutte le pedine</b> che si trovano sulle 3 caselle della L scelta (2 passi nella direzione lunga, poi 1 di lato, arrivo compreso), alleate comprese: <b>2 danni</b> ciascuna e <b>1 danno da ustione</b> all'inizio del turno successivo, una sola volta." },
    bishop: { name: "Collezionista di voci", hp: 6, atk: "Voci spezzate", dice: [3, 3], range: "In mischia: una o entrambe le caselle diagonali davanti a sé",
      ability: "<b>Passiva:</b> un solo tiro colpisce il nemico su <b>una</b> casella diagonale frontale oppure, se entrambe sono occupate da nemici, <b>entrambi insieme</b> con gli stessi danni. Non servono due bersagli per attaccare." },
    queen: { name: "Fata degli abissi", hp: 6, atk: "Raggio psichico", dice: [2, 4], range: "In mischia: un avversario intorno a sé, in ogni direzione; oppure Trama ipnotica a distanza, prima pedina in linea di visuale",
      ability: "<b>Raggio psichico (2d4 in mischia):</b> colpisce un <b>avversario intorno a sé</b>, in ogni direzione. <b>Attacco alternativo — Trama ipnotica:</b> a qualsiasi distanza in linea retta o diagonale colpisce la <b>prima pedina</b> in linea di visuale, senza oltrepassarla: <b>1 dado da 6</b> e la <b>congela</b>, facendole perdere il turno successivo (non può muoversi né attaccare)." },
    king: { name: "Signore di Sanguesogno", hp: 10, atk: "Arma di Sanguesogno", dice: [2, 6], range: "In mischia: un avversario intorno a sé",
      ability: "<b>Potere del Re — Grido antico</b> (una sola volta): il Re sacrifica <b>2 PF</b> e <b>marchia</b> un alleato che non sia un'Anima inafferrabile né il Re. Quando la <b>creatura marchiata</b> sta per morire per un danno mortale, puoi <b>sacrificare un'altra pedina alleata</b> diversa da lei e che non sia un'Anima inafferrabile: la pedina scelta cade e la marchiata resta in vita a <b>1 PF</b>. La scelta è tua, al momento del colpo." },
  },
  norvaliss: {
    pawn: { name: "Sentinella", hp: 5, atk: "QuadraX", dice: [3, 2], range: "In mischia: diagonale in avanti, come gli altri pedoni",
      ability: "Nessuna abilità. Se raggiunge l'altro lato della scacchiera, la fazione ottiene +1 danni a ogni attacco (cumulabile)." },
    rook: { name: "Cap titan", hp: 6, atk: "Colpo fratturante", dice: [2, 4], range: "A distanza: sulla sua verticale o orizzontale, a qualsiasi distanza, non perfora",
      ability: "<b>Passiva:</b> il colpo non perfora: colpisce la prima pedina in linea, e un alleato in linea blocca il tiro. Se attacca, il turno successivo è in ricarica: <b>non può né muoversi né attaccare</b> a causa dello sparo potente." },
    knight: { name: "Mecha pegasus", hp: 6, atk: "Colpo ionico", dice: [2, 4], range: "In mischia: un avversario intorno a sé, in ogni direzione",
      ability: "<b>Passiva — Propulsori:</b> può muoversi <b>prima oppure dopo l'attacco</b>, mai in entrambi i momenti: niente doppio movimento. Il movimento è il normale a L del Cavallo. Se attacca <b>prima di muoversi</b>, il Colpo ionico fa <b>+1 danni</b>." },
    bishop: { name: "FORGIATO", hp: 6, atk: "Canto della lama", dice: [2, 4], range: "In mischia: in diagonale, come gli altri alfieri",
      ability: "<b>Attiva — Stretta paralizzante:</b> in mischia in diagonale può paralizzare per un turno l'avversario che tocca; può bersagliare un nuovo target ogni suo turno. Se usa la stretta su un bersaglio, può attaccare un altro sull'altra diagonale o lo stesso paralizzato." },
    queen: { name: "Regina Cremisi", hp: 6, atk: "Sferzata divina", dice: [2, 4], range: "In mischia: un avversario intorno a sé, in qualsiasi direzione",
      ability: "<b>Passiva — Talismano resiliente:</b> non può essere affetta da condizioni speciali (paralisi, immobilizzato, bruciato ecc.): può solo subire danni da attacchi normali." },
    king: { name: "Re assolutista", hp: 10, atk: "Infliggi ferite gravi", dice: [2, 6], range: "In mischia: un avversario intorno a sé, come gli altri re",
      ability: "<b>Potere del Re</b> (una sola volta per partita): sacrifica <b>2 PF</b> per dare <b>3 PF</b> a un alleato qualsiasi (non a se stesso)." },
  },
};

export interface MirrorOption { key: string; label: string; desc: string }
export const MIRROR_OPTIONS: MirrorOption[] = [
  { key: "pawn", label: "Mostro aberrante — Egida aberrante", desc: "3 dadi da 2 in mischia, in linea orizzontale/verticale. Nessuna abilità." },
  { key: "knight", label: "Bestia rituale — Folli artigli", desc: "2 dadi da 4 in mischia in linea orizzontale/verticale: colpisce il nemico adiacente in linea senza afferrarlo e restando dov'è; se atterra in linea sulla casella di un nemico, lo afferra occupandola, come la Bestia rituale sull'ultima casella della L." },
  { key: "bishop", label: "Assalitore bestiale — Fendenti infuocati", desc: "Sempre 2 danni perforanti a distanza in linea orizzontale o verticale, fuoco amico compreso. Uno scudo della Guardia nera ferma la linea: la pedina scudata subisce i danni e chi sta dietro è salvo." },
  { key: "queen", label: "Signora dei mostri — Fuoco del caos", desc: "2 dadi da 4 in mischia in linea. Solo i danni: niente immortalità e niente -1 danno — la protezione della Signora resta solo della Signora vera." },
  { key: "king", label: "Re agghiacciante — Decapitatore", desc: "2 dadi da 6 in mischia in linea: l'arma più pesante (solo i danni: il Potere del Re non si copia)." },
  { key: "none", label: "Non attivare lo Specchio", desc: "Le Torri bestiali non potranno attaccare per tutta la partita." },
];

export const FACTION: Record<Faction, {
  label: string; short: string; icon: string; cls: string; tagline: string;
}> = {
  oscuri: { label: "Oscuri", short: "Oscuri", icon: "🌑", cls: "o", tagline: "Guardiani del Cristallo · scudi e Freccia magica" },
  bestie: { label: "Bestie del Caos", short: "Bestie", icon: "🔥", cls: "b", tagline: "Invasori dal varco · Specchio e fuoco" },
  trono: { label: "Trono di Sangue e Sogni", short: "Trono", icon: "🩸", cls: "t", tagline: "Fate malvagie Unseelie · inganni, fiamme e sogni" },
  norvaliss: { label: "Norvaliss", short: "Norvaliss", icon: "⚙️", cls: "n", tagline: "Impero magitecnico · circuiti, ingranaggi e Colpo fratturante" },
};
/** Avversario nella partita in corso (le fazioni sono quattro, i lati due). */
export function opponentOf(S: GameState, f: Faction): Faction {
  return S.sides[0] === f ? S.sides[1] : S.sides[0];
}
/** Direzione di avanzata: dipende dal lato schierato, non dalla fazione.
 *  sides[0] sta in alto (righe 0-1) e avanza verso il basso (+1);
 *  sides[1] sta in basso (righe 6-7) e avanza verso l'alto (-1). */
export function directionOf(S: GameState, f: Faction): number {
  return S.sides[0] === f ? 1 : -1;
}
export function factionClass(f: Faction): string { return FACTION[f].cls; }

export interface Piece {
  id: number; faction: Faction; type: PieceType; r: number; c: number;
  hp: number; maxHp: number; alive: boolean; moved: boolean; variant: number;
  trapped: boolean; trappedBy: string | null;
  /** Ustione di Ronan: 1 danno all'inizio del turno successivo, una volta. */
  burned: boolean;
  grabbedBy: number | null; grabbing: number | null;
  /** Appena sganciata dalla presa in questo turno: non può attaccare fino al turno successivo. */
  escapedGrab: boolean;
  shieldBy: number | null; shieldTarget: number | null;
  /** Cap titan: in ricarica dopo il Colpo fratturante, in questo turno non si muove né attacca. */
  noMove: boolean;
  /** Cap titan: ha attaccato, al prossimo suo turno sarà in ricarica. */
  noMoveNext: boolean;
  bonusDmg: number; crowned: boolean; label: string;
}

export interface LogEntry { html: string; cls: string }
export interface DiceInfo {
  faces: number[]; sides: number; fixed: boolean;
  label: string; total: number; bonus: number; seq: number;
}
export interface GameEvent { seq: number; sfx: string[]; dice: DiceInfo | null }

export interface PendingSacrifice {
  victimId: number;
  markedId: number;
  faction: Faction;
  sourceLabel: string;
}

export interface GameState {
  /** Le due fazioni in campo: [lato alto, lato basso]. */
  sides: [Faction, Faction];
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
  /** Creatura marchiata dal Grido antico del Signore di Sanguesogno. */
  markedId: number | null;
  /** Colpo mortale sul marchiato in attesa: quale alleato sacrificare? */
  pendingSacrifices: PendingSacrifice[];
  /** Fine turno rimandata finché la scelta del sacrificio è aperta. */
  pendingEndTurn: boolean;
  /** Ronan ha già usato Incendio in questo turno: se lo ha usato prima
   *  di muoversi, il movimento del turno è consumato (niente mossa dopo). */
  incendioUsedId: number | null;
  /** FORGIATO che hanno già usato la Stretta paralizzante in questo turno. */
  forgiatoUsed: Record<string, boolean>;
  /** Mecha pegasus che ha attaccato: può muoversi ancora coi Propulsori. */
  propulsoriId: number | null;
  /** Il movimento extra dei Propulsori è in corso (solo lui può muoversi). */
  propulsoriActive: boolean;
  /** Simulazioni IA: il sacrificio si decide da solo, senza prompt. */
  autoSacrifice?: boolean;
  pawnBonus: Record<Faction, number>;
  lastMove: { from: { r: number; c: number }; to: { r: number; c: number } } | null;
  winner: Faction | null;
  abilitiesUsedThisTurn: boolean;
  roll: Record<Faction, number> | null;
  log: LogEntry[];
  undo: { pieces: Piece[]; pawnBonus: Record<Faction, number>; lastMove: GameState["lastMove"] } | null;
  lastEvent: GameEvent | null;
  seq: number;
}

export function emptyNames(): Record<Faction, string> {
  return { oscuri: "", bestie: "", trono: "", norvaliss: "" };
}

export function freshState(
  names: Partial<Record<Faction, string>>,
  timerOn: boolean,
  sides: [Faction, Faction] = ["bestie", "oscuri"],
): GameState {
  const S: GameState = {
    sides: sides[0] === sides[1] ? ["bestie", "oscuri"] : [...sides],
    pieces: [], phase: "setup-roll", turn: null, first: null, round: 1, mirror: null,
    names: { ...emptyNames(), ...names }, timerOn, deadline: null,
    movedId: null, castleIds: null, attackerId: null, attacked: false,
    guardiaUsed: {},
    kingPowerUsed: { oscuri: false, bestie: false, trono: false, norvaliss: false },
    linkAllyId: null, markedId: null, pendingSacrifices: [],
    pendingEndTurn: false, incendioUsedId: null,
    forgiatoUsed: {}, propulsoriId: null, propulsoriActive: false,
    pawnBonus: { oscuri: 0, bestie: 0, trono: 0, norvaliss: 0 }, lastMove: null, winner: null,
    abilitiesUsedThisTurn: false, roll: null, log: [], undo: null, lastEvent: null, seq: 0,
  };
  setupPieces(S);
  pushLog(S, `⚔️ Le fazioni si schierano: <b>${FACTION[S.sides[1]].label}</b> contro <b>${FACTION[S.sides[0]].label}</b>. Che vinca chi abbatte il Re nemico!`, "sys");
  return S;
}

/** Stanze create prima della terza fazione: completa i campi nuovi. */
export function normalizeState(S: GameState): GameState {
  if (!S.sides || S.sides.length !== 2 || S.sides[0] === S.sides[1]) {
    S.sides = ["bestie", "oscuri"];
  }
  S.names = { ...emptyNames(), ...S.names };
  S.kingPowerUsed = Object.assign(
    { oscuri: false, bestie: false, trono: false, norvaliss: false },
    S.kingPowerUsed as Partial<Record<Faction, boolean>>,
  );
  S.pawnBonus = Object.assign(
    { oscuri: 0, bestie: 0, trono: 0, norvaliss: 0 },
    S.pawnBonus as Partial<Record<Faction, number>>,
  );
  S.markedId = S.markedId ?? null;
  S.pendingSacrifices = S.pendingSacrifices ?? [];
  S.pendingEndTurn = S.pendingEndTurn ?? false;
  S.incendioUsedId = S.incendioUsedId ?? null;
  S.forgiatoUsed = S.forgiatoUsed ?? {};
  S.propulsoriId = S.propulsoriId ?? null;
  S.propulsoriActive = S.propulsoriActive ?? false;
  // Stanze salvate con la vecchia regola (Incendio prima del movimento
  // e poi mossa di Ronan): ora attaccare prima consuma il movimento,
  // quindi la partita in corso passa subito alla fase azione.
  if (S.incendioUsedId !== null && S.phase === "move") {
    S.phase = "action";
    S.attackerId = S.incendioUsedId;
    S.attacked = true;
  }
  S.pieces.forEach((p) => {
    p.trappedBy = p.trappedBy ?? (p.trapped ? "Freccia magica" : null);
    p.burned = p.burned ?? false;
    p.noMove = p.noMove ?? false;
    p.noMoveNext = p.noMoveNext ?? false;
  });
  return S;
}

export function setupPieces(S: GameState): void {
  S.pieces = [];
  let id = 0;
  const back: PieceType[] = ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"];
  S.sides.forEach((f, side) => {
    const backRow = side === 0 ? 0 : 7;
    const pawnRow = side === 0 ? 1 : 6;
    back.forEach((t, c) => { S.pieces.push(mkPiece(S, id++, f, t, backRow, c)); });
    for (let c = 0; c < 8; c++) S.pieces.push(mkPiece(S, id++, f, "pawn", pawnRow, c));
  });
}

export function mkPiece(S: GameState, id: number, f: Faction, t: PieceType, r: number, c: number): Piece {
  const d = DEFS[f][t];
  const variant = S.pieces.filter((q) => q.faction === f && q.type === t).length;
  return {
    id, faction: f, type: t, r, c, hp: d.hp, maxHp: d.hp, alive: true, moved: false, variant,
    trapped: false, trappedBy: null, burned: false,
    grabbedBy: null, grabbing: null, escapedGrab: false, shieldBy: null, shieldTarget: null,
    noMove: false, noMoveNext: false,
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
/** Numero di Mostri aberranti caduti di una fazione. */
export function aberrantiCaduti(S: GameState, f: Faction): number {
  return S.pieces.filter((p) => p.faction === f && p.type === "pawn" && !p.alive).length;
}
/** La protezione della Signora vale SOLO per la Signora vera: le Torri
 *  bestiali che la copiano con lo Specchio del caos prendono solo il
 *  Fuoco del caos 2d4, niente immortalità e niente -1 danno. */
export function hasSignoraProtection(_S: GameState, p: Piece): boolean {
  return p.faction === "bestie" && p.type === "queen";
}
/** Immunità della Signora vera (non dello scudo): vale anche contro
 *  gli attacchi in linea, che invece feriscono la pedina scudata. */
export function isSignoraImmortal(S: GameState, p: Piece): boolean {
  return p.faction === "bestie" && p.type === "queen" && allMostriAlive(S);
}
/** Protezione della Signora dei mostri: 0 Aberranti caduti = immortale
 *  (0 danni, gestito da isImmune); morto il primo Aberrante subisce
 *  1 danno in meno da qualsiasi colpo (un colpo da 1 danno non le fa
 *  alcun danno, ustione e presa comprese) finché non muore anche il
 *  secondo; da 2 caduti in poi danni pieni. Solo la Signora vera. */
export function signoraReducedDamage(S: GameState, p: Piece, amount: number): number {
  if (!hasSignoraProtection(S, p) || amount <= 0) return amount;
  const fallen = aberrantiCaduti(S, p.faction);
  if (fallen === 0) return 0;
  if (fallen === 1) return Math.max(0, amount - 1);
  return amount;
}
export function signoraProtectionText(S: GameState, f: Faction): string {
  const fallen = aberrantiCaduti(S, f);
  if (fallen === 0) return "immortale (immune a danni e abilità) finché tutti gli Aberranti sono vivi";
  if (fallen === 1) return "subisce 1 danno in meno da qualsiasi colpo (un colpo da 1 non le fa alcun danno, ustione e presa comprese), finché non muore anche il secondo Aberrante";
  return "subisce danni pieni (due o più Aberranti caduti)";
}
/** La pedina indossa lo scudo attivo di una Guardia nera viva. */
export function hasShield(S: GameState, p: Piece): boolean {
  if (p.shieldBy === null) return false;
  const g = piece(S, p.shieldBy);
  return !!g && g.alive;
}
export function isImmune(S: GameState, p: Piece): string | null {
  if (hasShield(S, p)) return "scudo della Guardia nera";
  if (isSignoraImmortal(S, p)) return "immunità della Signora dei mostri";
  return null;
}
/** Talismano resiliente: la Regina Cremisi non può essere affetta da
 *  condizioni speciali (paralisi, immobilizzato, congelato, bruciato,
 *  intrappolato, afferrato): può solo subire danni da attacchi normali. */
export function conditionImmune(p: Piece): boolean {
  return p.faction === "norvaliss" && p.type === "queen";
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
export interface Move {
  r: number; c: number;
  castle?: { rookId: number; rookDestC: number };
  /** Inganno finale: scambio di posto con questa Anima inafferrabile. */
  swapId?: number;
}
export function movesFor(S: GameState, p: Piece): Move[] {
  if (!p.alive || p.trapped || p.noMove) return [];
  let res: Move[] = [];
  const dir = directionOf(S, p.faction);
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
        const rooks = at(S, p.r, rookCol).filter((q) => q.faction === p.faction && q.type === "rook" && !q.moved && !q.noMove);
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
          // Torre bestiale che copia la Bestia rituale: come lei può
          // atterrare sulla casella di un nemico (in linea, non a L)
          // per avvinghiarsi a lui con la presa.
          if (p.faction === "bestie" && p.type === "rook" && S.mirror === "knight" && occ.every((q) => q.faction !== p.faction)) {
            add(r, c);
          }
          break;
        }
        r += dr; c += dc;
      }
    });
  }
  // Inganno finale: il Maestro degli inganni si scambia di posto con
  // un'Anima inafferrabile alleata. È tutto il suo movimento.
  if (p.faction === "trono" && p.type === "rook") {
    alivePieces(S, "trono")
      .filter((q) => q.type === "pawn" && q.id !== p.id)
      .forEach((q) => add(q.r, q.c, { swapId: q.id }));
  }
  return res;
}

/* ---------- Attacco ---------- */
export interface AttackSpec {
  dice: [number, number] | null; fixed: number | null; kind: string; atkName: string;
  /** "primary" oppure l'attacco alternativo (Trama ipnotica). */
  attackId: string;
}
export function attackSpec(S: GameState, p: Piece, attackId = "primary"): AttackSpec | null {
  const d = def(p);
  if (p.faction === "bestie" && p.type === "rook") {
    if (!S.mirror || S.mirror === "none") return null;
    const src = DEFS.bestie[S.mirror as PieceType];
    const kind = S.mirror === "bishop" ? "line-orth" : S.mirror === "knight" ? "grab-orth" : "orth-adj";
    return { dice: src.dice || null, fixed: src.fixed || null, kind, atkName: src.atk + " (Specchio del caos)", attackId: "primary" };
  }
  if (attackId === "trama") {
    if (!(p.faction === "trono" && p.type === "queen")) return null;
    return { dice: [1, 6], fixed: null, kind: "trama", atkName: "Trama ipnotica", attackId: "trama" };
  }
  let kind: string;
  if (p.faction === "trono" && p.type === "queen") kind = "psichico";
  else if (p.type === "pawn") kind = "pawn-diag";
  else if (p.type === "rook") kind = p.faction === "norvaliss" ? "orth-ranged" : "orth-adj";
  else if (p.type === "knight") {
    kind = p.faction === "oscuri" ? "knight-ranged"
      : p.faction === "trono" ? "incendio"
      : p.faction === "norvaliss" ? "around" : "knight-grab";
  } else if (p.type === "bishop") {
    kind = p.faction === "oscuri" || p.faction === "norvaliss" ? "diag-adj"
      : p.faction === "trono" ? "diag-front-both" : "line-diag";
  } else kind = "around";
  return { dice: d.dice || null, fixed: d.fixed || null, kind, atkName: d.atk, attackId: "primary" };
}

/** Tutti gli attacchi a scelta di una pedina (la Fata ne ha due). */
export function attackSpecs(S: GameState, p: Piece): AttackSpec[] {
  const primary = attackSpec(S, p);
  const out: AttackSpec[] = primary ? [primary] : [];
  const trama = attackSpec(S, p, "trama");
  if (trama) out.push(trama);
  return out;
}

/** Le 3 caselle della L di Incendio: 2 passi nella direzione lunga,
 *  poi 1 di lato, casella di arrivo compresa. */
export function incendioSquares(p: Piece, destR: number, destC: number): { r: number; c: number }[] | null {
  const dr = destR - p.r, dc = destC - p.c;
  const adr = Math.abs(dr), adc = Math.abs(dc);
  if (!((adr === 2 && adc === 1) || (adr === 1 && adc === 2))) return null;
  if (!inB(destR, destC)) return null;
  const sr = Math.sign(dr), sc = Math.sign(dc);
  if (adr === 2) {
    return [
      { r: p.r + sr, c: p.c },
      { r: p.r + 2 * sr, c: p.c },
      { r: destR, c: destC },
    ];
  }
  return [
    { r: p.r, c: p.c + sc },
    { r: p.r, c: p.c + 2 * sc },
    { r: destR, c: destC },
  ];
}

export interface IncendioOption {
  r: number; c: number;
  squares: { r: number; c: number }[];
  targetIds: number[];
}
export function incendioOptions(S: GameState, p: Piece): IncendioOption[] {
  if (!p.alive || p.trapped || p.grabbedBy !== null || p.escapedGrab) return [];
  if (!(p.faction === "trono" && p.type === "knight")) return [];
  const out: IncendioOption[] = [];
  [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]].forEach(([dr, dc]) => {
    const r = p.r + (dr as number), c = p.c + (dc as number);
    const squares = incendioSquares(p, r, c);
    if (!squares) return;
    const targetIds = squares.flatMap((sq) => at(S, sq.r, sq.c).map((q) => q.id));
    out.push({ r, c, squares, targetIds });
  });
  return out;
}

export interface AttackOption {
  r: number; c: number; targetId?: number;
  kind: "piece" | "line" | "multi";
  dir?: [number, number];
  attackId: string;
  /** Bestia rituale: true = attacco sull'ultima casella della L, afferra. */
  grab?: boolean;
  /** true = colpo senza presa (Bestia adiacente, o Torre-Specchio in linea). */
  noGrab?: boolean;
  /** Bersagli colpiti insieme (Voci spezzate: una o entrambe le diagonali frontali). */
  targetIds?: number[];
}
export function attackOptions(S: GameState, p: Piece): AttackOption[] {
  // Chi è afferrato non attacca; chi si è appena sganciato scappando
  // non attacca in quel turno (torna a poterlo fare dal turno dopo).
  // Il Cap titan in ricarica non attacca nel suo turno successivo.
  if (!p.alive || p.trapped || p.grabbedBy !== null || p.escapedGrab || p.noMove) return [];
  const res: AttackOption[] = [];
  const dir = directionOf(S, p.faction);
  const enemyAt = (r: number, c: number) => at(S, r, c).filter((q) => q.faction !== p.faction);
  for (const spec of attackSpecs(S, p)) {
    // Incendio è un'abilità a sé: dopo il movimento di Ronan, oppure
    // subito da fermo consumando il movimento del turno. Non è
    // l'attacco normale della fase azione.
    if (spec.kind === "incendio") continue;
    const addPiece = (q: Piece, grab = false, noGrab = false) => {
      res.push({ r: q.r, c: q.c, targetId: q.id, kind: "piece", attackId: spec.attackId, grab, noGrab });
    };
    const adj = (dirs: number[][], grab = false, noGrab = false) => dirs.forEach((d) => {
      const dr = d[0] as number, dc = d[1] as number;
      if (inB(p.r + dr, p.c + dc)) enemyAt(p.r + dr, p.c + dc).forEach((q) => addPiece(q, grab, noGrab));
    });
    if (spec.kind === "pawn-diag") {
      [-1, 1].forEach((dc) => { if (inB(p.r + dir, p.c + dc)) enemyAt(p.r + dir, p.c + dc).forEach((q) => addPiece(q)); });
    } else if (spec.kind === "orth-adj" || spec.kind === "grab-orth") {
      // Torre bestiale che copia la Bestia: adiacente in linea, senza afferrare.
      adj([[-1, 0], [1, 0], [0, -1], [0, 1]], false, spec.kind === "grab-orth");
    } else if (spec.kind === "diag-adj") {
      adj([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
    } else if (spec.kind === "diag-front-both") {
      // Voci spezzate: basta un nemico su una delle due caselle
      // diagonali davanti; se ci sono nemici su entrambe, lo stesso
      // tiro li colpisce insieme.
      const targets = [-1, 1]
        .filter((dc) => inB(p.r + dir, p.c + dc))
        .flatMap((dc) => enemyAt(p.r + dir, p.c + dc));
      if (targets.length) {
        const targetIds = targets.map((q) => q.id);
        targets.forEach((q) => {
          res.push({
            r: q.r, c: q.c, targetId: q.id, kind: "multi",
            attackId: spec.attackId, targetIds,
          });
        });
      }
    } else if (spec.kind === "around") {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        if (inB(p.r + dr, p.c + dc)) enemyAt(p.r + dr, p.c + dc).forEach((q) => addPiece(q));
      }
    } else if (spec.kind === "knight-ranged") {
      adj([[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]);
    } else if (spec.kind === "knight-grab") {
      // Bestia rituale: la presa scatta solo sull'ultima casella
      // della L, cioè sulla preda su cui è atterrata col salto (o a
      // cui è già avvinghiata). In alternativa attacca un nemico in
      // una casella adiacente intorno a sé con 2d4, senza afferrare
      // e restando dov'è.
      enemyAt(p.r, p.c).forEach((q) => addPiece(q, true));
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        if (inB(p.r + dr, p.c + dc)) {
          enemyAt(p.r + dr, p.c + dc).forEach((q) => addPiece(q, false, true));
        }
      }
    } else if (spec.kind === "psichico") {
      // Raggio psichico (2d4 in mischia): un avversario intorno
      // alla Fata, in ogni direzione.
      adj([[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]);
    } else if (spec.kind === "trama") {
      // Trama ipnotica: prima pedina in linea di visuale, retta o
      // diagonale; non oltrepassa nessuno, alleati compresi come
      // ostacolo (ma il bersaglio deve essere un nemico).
      const dirs: [number, number][] = [
        [-1, 0], [1, 0], [0, -1], [0, 1],
        [-1, -1], [-1, 1], [1, -1], [1, 1],
      ];
      dirs.forEach((d) => {
        let r = p.r + d[0], c = p.c + d[1];
        while (inB(r, c)) {
          const occ = at(S, r, c);
          if (occ.length) {
            occ.filter((q) => q.faction !== p.faction).forEach((q) => addPiece(q));
            break;
          }
          r += d[0]; c += d[1];
        }
      });
    } else if (spec.kind === "orth-ranged") {
      // Colpo fratturante del Cap titan: a qualsiasi distanza sulla
      // verticale o orizzontale, ma non perfora — colpisce la prima
      // pedina in linea, e un alleato in linea blocca il tiro.
      const dirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      dirs.forEach((d) => {
        let r = p.r + d[0], c = p.c + d[1];
        while (inB(r, c)) {
          const occ = at(S, r, c);
          if (occ.length) {
            occ.filter((q) => q.faction !== p.faction).forEach((q) => addPiece(q));
            break;
          }
          r += d[0]; c += d[1];
        }
      });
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
        if (has) squares.forEach((sq) => {
          res.push({ r: sq.r, c: sq.c, kind: "line", dir: d, attackId: spec.attackId });
        });
      });
    }
    // Chi combatte in mischia può colpire anche un nemico sulla propria
    // casella (es. la Bestia rituale atterrata addosso senza avvinghiarsi
    // perché il bersaglio era immune: la preda resta libera di reagire).
    // La Torre-Specchio che copia la Bestia, atterrata sulla preda, la
    // afferra come lei: per lei il colpo sulla propria casella è una presa.
    if (["pawn-diag", "orth-adj", "diag-adj", "diag-front-both", "around", "grab-orth"].includes(spec.kind)) {
      enemyAt(p.r, p.c).forEach((q) => addPiece(q, spec.kind === "grab-orth", false));
    }
  }
  return res;
}

/**
 * Pedine colpite da un attacco in linea (Assalitore bestiale, o Torre
 * bestiale che lo copia con lo Specchio): tutte quelle sulla linea,
 * alleati compresi, ma la linea si ferma sulla prima casella con una
 * pedina protetta dallo scudo della Guardia nera: quella pedina
 * subisce i danni e chi sta dietro è salvo (lo scudo non la rende
 * immune al colpo in linea, ferma solo la perforazione).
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
  if (S.markedId === p.id) S.markedId = null;
  S.pendingSacrifices = S.pendingSacrifices.filter((x) => x.victimId !== p.id);
  // Scelte aperte con la vecchia regola (vittima diversa dal
  // marchiato): se il marchiato cade prima della scelta, chi
  // aspettava il suo sacrificio non può più essere salvato.
  const orphaned = S.pendingSacrifices.filter((x) => x.markedId === p.id);
  if (orphaned.length) {
    S.pendingSacrifices = S.pendingSacrifices.filter((x) => x.markedId !== p.id);
    orphaned.forEach((x) => {
      const v = piece(S, x.victimId);
      if (v && v.alive) { v.hp = 0; killPiece(S, v, fx); }
    });
  }
  pushLog(S, "💀 <b>" + p.label + "</b> (" + FACTION[p.faction].label + ") cade sul campo di battaglia!", factionClass(p.faction));
  fx.sfx.push(p.type === "king" ? "king-death" : "death");
  if (p.type === "king" && !S.winner) {
    S.winner = opponentOf(S, p.faction); S.phase = "over"; S.deadline = null;
    S.pendingSacrifices = [];
  }
}

const TYPE_RANK: Record<PieceType, number> = {
  pawn: 1, bishop: 3, knight: 3, rook: 3, queen: 5, king: 10,
};

/**
 * Pedine che il giocatore del Trono può sacrificare per il Grido
 * antico: alleate vive, diverse dalla creatura marchiata che sta
 * per morire e mai Anime inafferrabili. Il Signore di Sanguesogno
 * è tra le scelte possibili, ma sacrificarlo fa perdere subito.
 * (Nelle scelte aperte con la vecchia regola, vittima diversa dal
 * marchiato, il sacrificio possibile resta il marchiato stesso.)
 */
export function sacrificeCandidates(S: GameState, pending: PendingSacrifice): Piece[] {
  if (pending.victimId !== pending.markedId) {
    const marked = piece(S, pending.markedId);
    return marked && marked.alive ? [marked] : [];
  }
  return alivePieces(S, pending.faction)
    .filter((p) => p.id !== pending.victimId && p.type !== "pawn")
    .sort((a, b) =>
      (a.type === "king" ? 1 : 0) - (b.type === "king" ? 1 : 0) ||
      TYPE_RANK[a.type] - TYPE_RANK[b.type] ||
      a.hp - b.hp ||
      a.id - b.id);
}

/**
 * Il computer sceglie da solo il sacrificio: l'alleato non-Anima
 * che vale meno (mai il Re), solo se la marchiata salvata vale
 * di più. Ritorna l'id da sacrificare, o null per lasciarla cadere.
 */
export function chooseSacrifice(S: GameState, pending: PendingSacrifice): number | null {
  const victim = piece(S, pending.victimId);
  if (!victim || !victim.alive) return null;
  const candidates = sacrificeCandidates(S, pending)
    .filter((p) => p.type !== "king");
  if (!candidates.length) return null;
  const valueOf = (p: Piece, hp: number) =>
    TYPE_RANK[p.type] * 10 + hp + p.bonusDmg * 4;
  const cheapest = [...candidates].sort(
    (a, b) => valueOf(a, a.hp) - valueOf(b, b.hp) || a.id - b.id,
  )[0] as Piece;
  return valueOf(victim, 1) > valueOf(cheapest, cheapest.hp)
    ? cheapest.id
    : null;
}

/** Il computer sacrifica qualcuno solo se ne vale la pena. */
export function shouldSacrifice(S: GameState, pending: PendingSacrifice): boolean {
  return chooseSacrifice(S, pending) !== null;
}

/**
 * Risolve la prima scelta di sacrificio aperta. Con `accept` serve
 * l'id della pedina alleata da sacrificare (diversa dalla marchiata,
 * non un'Anima inafferrabile); senza, o con un id non valido, la
 * scelta resta aperta e ritorna false.
 */
export function resolveSacrifice(
  S: GameState, accept: boolean, fx: Fx, sacrificeId?: number,
): boolean {
  const pending = S.pendingSacrifices[0];
  if (!pending) return false;
  const victim = piece(S, pending.victimId);
  if (!victim || !victim.alive) {
    S.pendingSacrifices.shift();
    return true;
  }
  if (!accept) {
    S.pendingSacrifices.shift();
    pushLog(S, pending.victimId === pending.markedId
      ? `🩸 Nessun sacrificio per il Grido antico: <b>${victim.label}</b>, la creatura marchiata, cade sotto il colpo mortale.`
      : `🩸 Il marchio non viene speso: <b>${victim.label}</b> cade sotto il colpo mortale.`, "t");
    victim.hp = 0;
    killPiece(S, victim, fx);
    return true;
  }
  const chosenId = sacrificeId
    ?? (pending.victimId !== pending.markedId ? pending.markedId : undefined);
  const sacrifice = sacrificeCandidates(S, pending)
    .find((p) => p.id === chosenId);
  if (!sacrifice) return false;
  S.pendingSacrifices.shift();
  victim.hp = 1;
  S.markedId = null;
  pushLog(S, pending.victimId === pending.markedId
    ? `🩸 <b>${sacrifice.label}</b> viene sacrificato dal Grido antico: <b>${victim.label}</b>, la creatura marchiata, resta in vita a <b>1 PF</b>.`
    : `🩸 <b>${sacrifice.label}</b> viene sacrificato dal Grido antico: <b>${victim.label}</b> resta in vita a <b>1 PF</b>.`, "t");
  fx.sfx.push("sacrifice");
  killPiece(S, sacrifice, fx);
  return true;
}

export function applyDamage(S: GameState, target: Piece, amount: number, sourceLabel: string, fx: Fx, opts?: { ignoreShield?: boolean }): { dealt: number; immune: boolean } {
  const imm = isImmune(S, target);
  // Attacco in linea: lo scudo ferma la linea ma la pedina scudata
  // subisce i danni; l'immortalità della Signora resta invece intatta.
  const shieldBypassed = !!opts?.ignoreShield && hasShield(S, target) && !isSignoraImmortal(S, target);
  if (imm && !shieldBypassed) {
    pushLog(S, "✨ <b>" + target.label + "</b> è immune (" + imm + "): nessun danno da " + sourceLabel + ".");
    fx.sfx.push("immune");
    return { dealt: 0, immune: true };
  }
  // Protezione della Signora dei mostri: immortale con tutti gli
  // Aberranti vivi; morto il primo, 1 danno in meno da qualsiasi
  // colpo (ustione e presa comprese: un colpo da 1 fa 0 danni)
  // finché non muore anche il secondo; poi danni pieni.
  if (hasSignoraProtection(S, target)) {
    const reduced = signoraReducedDamage(S, target, amount);
    if (reduced !== amount) {
      pushLog(S, "✨ La protezione della <b>Signora dei mostri</b> (" + aberrantiCaduti(S, target.faction) + " Aberranti caduti) riduce il colpo da " + amount + " a <b>" + reduced + "</b> danni: " + signoraProtectionText(S, target.faction) + ".");
      amount = reduced;
    }
    if (amount <= 0) return { dealt: 0, immune: false };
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
        // Anche l'eccesso del legame è ridotto dalla protezione
        // della Signora (se il partner legato è la Signora vera).
        const reducedOverflow = signoraReducedDamage(S, linkPartner, overflow);
        if (reducedOverflow !== overflow) pushLog(S, "✨ La protezione della <b>Signora dei mostri</b> (" + aberrantiCaduti(S, linkPartner.faction) + " Aberranti caduti) riduce l'eccesso da " + overflow + " a <b>" + reducedOverflow + "</b> danni: " + signoraProtectionText(S, linkPartner.faction) + ".");
        linkPartner.hp -= reducedOverflow;
        pushLog(S, "💥 <b>" + linkPartner.label + "</b> scende a " + Math.max(0, linkPartner.hp) + " PF.");
        if (linkPartner.hp <= 0) killPiece(S, linkPartner, fx);
      }
    }
    return { dealt: amount, immune: false };
  }
  // Grido antico: quando la creatura marchiata sta per morire, il
  // suo giocatore può sacrificare un'altra pedina alleata diversa
  // da lei e che non sia un'Anima inafferrabile, salvandola a 1 PF.
  // La scelta è del difensore: la marchiata resta a 1 PF finché non
  // decide (nelle simulazioni IA decide subito l'euristica).
  const markedLethal =
    target.faction === "trono" && amount >= target.hp &&
    S.markedId === target.id &&
    !S.pendingSacrifices.some((x) => x.victimId === target.id);
  if (markedLethal) {
    const pending: PendingSacrifice = {
      victimId: target.id, markedId: target.id,
      faction: target.faction, sourceLabel,
    };
    if (sacrificeCandidates(S, pending).length) {
      fx.sfx.push("hit");
      pushLog(S, "💥 <b>" + target.label + "</b> subisce <b>" + amount + "</b> danni da " + sourceLabel + ": colpo <b>mortale</b> sulla creatura marchiata!");
      target.hp = 1;
      S.pendingSacrifices.push(pending);
      if (S.autoSacrifice) {
        const chosen = chooseSacrifice(S, pending);
        resolveSacrifice(S, chosen !== null, fx, chosen ?? undefined);
      } else {
        pushLog(S, `🩸 <b>Grido antico:</b> <b>${target.label}</b> sta per morire. ${logName(S, target.faction)} può sacrificare una pedina alleata diversa da lei, che non sia un'Anima inafferrabile, per salvarla a <b>1 PF</b>.`, "t");
        fx.sfx.push("grido");
      }
      return { dealt: amount, immune: false };
    }
  }
  target.hp -= amount;
  fx.sfx.push("hit");
  pushLog(S, "💥 <b>" + target.label + "</b> subisce <b>" + amount + "</b> danni da " + sourceLabel + " → " + Math.max(0, target.hp) + " PF.");
  if (target.hp <= 0) {
    killPiece(S, target, fx);
    if (markedLethal) {
      pushLog(S, `🩸 <b>Grido antico:</b> nessuna pedina alleata sacrificabile (diversa da <b>${target.label}</b> e non un'Anima inafferrabile): la creatura marchiata non può essere salvata.`, "t");
    }
  }
  return { dealt: amount, immune: false };
}

/** Costo in PF del Potere del Re: Oscuri 3 PF (Luna urlante, +3
 *  danni permanenti), tutte le altre fazioni (Legame delle Bestie,
 *  Grido antico del Trono, Re assolutista) 2 PF. */
export function kingPowerCost(f: Faction): number {
  return f === "oscuri" ? 3 : 2;
}

function kingPaysCost(S: GameState, f: Faction, fx: Fx): void {
  const king = alivePieces(S, f).find((q) => q.type === "king");
  if (!king) return;
  const cost = kingPowerCost(f);
  king.hp -= cost;
  pushLog(S, "👑 <b>" + king.label + "</b> paga il prezzo del potere: −" + cost + " PF → " + Math.max(0, king.hp) + " PF.", factionClass(f));
  if (king.hp <= 0) killPiece(S, king, fx);
}

export function badges(S: GameState, p: Piece): string[] {
  const b: string[] = [];
  if (p.shieldBy !== null) b.push("🛡️");
  if (p.trapped) b.push("⛓️");
  if (p.grabbedBy !== null) b.push("✊");
  if (S.linkAllyId === p.id || (p.faction === "bestie" && p.type === "king" && S.linkAllyId !== null)) b.push("🔗");
  if (S.markedId === p.id) b.push("🩸");
  if (p.burned) b.push("♨️");
  if (p.noMove) b.push("🔋");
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
  | { type: "attack"; r: number; c: number; attackId?: string }
  | { type: "incendio"; pieceId: number; r: number; c: number }
  | { type: "sacrificeChoice"; accept: boolean; sacrificeId?: number }
  | { type: "shield"; guardiaId: number; targetId: number }
  | { type: "shieldRemove"; guardiaId: number }
  | { type: "kingPower"; targetId: number }
  | { type: "paralyze"; forgiatoId: number; targetId: number }
  | { type: "propulsori" }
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
  const preyAtDest = p.faction === "bestie" && (p.type === "knight" || (p.type === "rook" && S.mirror === "knight"))
    ? at(S, m.r, m.c).filter((q) => q.faction !== p.faction)
    : [];
  const swapPartner = m.swapId !== undefined ? piece(S, m.swapId) : undefined;
  if (swapPartner && swapPartner.alive) {
    // Inganno finale: l'Anima prende il posto del Maestro e viceversa.
    // Se l'Anima era afferrata, lo scambio la strappa alla presa.
    if (swapPartner.grabbedBy !== null) {
      const beast = piece(S, swapPartner.grabbedBy);
      if (beast && beast.grabbing === swapPartner.id) beast.grabbing = null;
      swapPartner.grabbedBy = null;
    }
    swapPartner.r = from.r; swapPartner.c = from.c; swapPartner.moved = true;
  }
  p.r = m.r; p.c = m.c; p.moved = true;
  S.lastMove = { from, to: { r: m.r, c: m.c } };
  S.movedId = p.id; S.attackerId = p.id; S.castleIds = null;
  if (swapPartner && swapPartner.alive) {
    pushLog(S, `🩸🎭 <b>Inganno finale!</b> <b>${p.label}</b> si scambia di posto con <b>${swapPartner.label}</b>: ora è in ${sqName(m.r, m.c)}, l'Anima in ${sqName(from.r, from.c)}.`, "t");
    fx.sfx.push("magic");
  } else if (preyAtDest.length) {
    const leap = p.type === "knight" ? "salta a L" : "scivola in linea";
    pushLog(S, "🔥✊ <b>" + p.label + "</b> " + leap + " " + sqName(from.r, from.c) + " → " + sqName(m.r, m.c) + " e atterra su <b>" + (preyAtDest[0] as Piece).label + "</b>: ora può avvinghiarsi e colpire con i Folli artigli.", "b");
  } else {
    pushLog(S, FACTION[p.faction].icon + " <b>" + p.label + "</b> si muove " + sqName(from.r, from.c) + " → " + sqName(m.r, m.c) + ".", factionClass(p.faction));
  }
  if (m.castle) {
    const rook = piece(S, m.castle.rookId);
    if (rook) {
      rook.c = m.castle.rookDestC; rook.moved = true;
      S.castleIds = [p.id, rook.id];
      pushLog(S, "🏰 <b>Arrocco!</b> " + rook.label + " si sposta in " + sqName(rook.r, rook.c) + ". Potrà attaccare il Re oppure la Torre.", factionClass(p.faction));
    }
  }
  const farRow = directionOf(S, p.faction) === -1 ? 0 : 7;
  if (p.type === "pawn" && !p.crowned && p.r === farRow) {
    p.crowned = true; S.pawnBonus[p.faction] += 1;
    pushLog(S, "👑 <b>" + p.label + "</b> raggiunge l'altro lato della scacchiera! La fazione ottiene <b>+1 danni</b> a ogni attacco (totale +" + S.pawnBonus[p.faction] + ").", factionClass(p.faction));
    fx.sfx.push("crown");
  }
  refreshShields(S);
  S.phase = "action";
  fx.sfx.push((m.castle ? "castle:" : "move:") + p.faction);
}

function doAttack(S: GameState, attacker: Piece, opt: AttackOption, fx: Fx): DiceInfo | null {
  const spec = attackSpec(S, attacker, opt.attackId);
  if (!spec) return null;
  const bonus = S.pawnBonus[attacker.faction] + attacker.bonusDmg;
  // Mecha pegasus: +1 danni se attacca prima di essersi mosso in questo turno.
  const pegBonus = (attacker.faction === "norvaliss" && attacker.type === "knight" && S.movedId !== attacker.id) ? 1 : 0;
  // La presa scatta solo sull'ultima casella della L della Bestia
  // rituale — e per la Torre che la copia, quando è atterrata in
  // linea sulla preda: adiacente colpisce senza afferrare e resta dov'è.
  const willGrab = (spec.kind === "knight-grab" || spec.kind === "grab-orth") && !!opt.grab;
  pushLog(S, FACTION[attacker.faction].icon + " <b>" + attacker.label + "</b> usa <b>" + spec.atkName + "</b>!", factionClass(attacker.faction));
  /* Attacco con firma sonora: fazione dell'attaccante + tipo di
     colpo, così ogni fazione suona diversa anche a occhi chiusi. */
  fx.sfx.push(
    "attack:" + attacker.faction + ":" + (
      spec.kind === "orth-ranged" ? "cannon"
      : spec.kind === "line-diag" || spec.kind === "line-orth" ? "fire"
      : spec.kind === "knight-ranged" || spec.kind === "trama" || spec.kind === "psichico" || spec.kind === "diag-front-both" ? "magic"
      : spec.kind === "knight-grab" || spec.kind === "grab-orth" ? "grab"
      : "slash"
    ),
  );
  let faces: number[], sum: number, sides: number;
  if (spec.fixed) { faces = [spec.fixed]; sum = spec.fixed; sides = 0; }
  else {
    const [n, sd] = spec.dice as [number, number];
    sides = sd;
    faces = Array.from({ length: n }, () => rollDie(sd));
    sum = faces.reduce((a, b) => a + b, 0);
  }
  const total = sum + bonus + pegBonus;
  if (bonus || pegBonus) pushLog(S, "🎲 Dadi: " + faces.join(" + ") + " = " + sum + (bonus ? ", più <b>+" + bonus + " bonus</b>" : "") + (pegBonus ? ", più <b>+1</b> perché il Mecha pegasus attacca <b>prima di muoversi</b>" : "") + " → <b>" + total + " danni</b>.");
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
    // Attacco in linea (Assalitore bestiale o Torre-Specchio che lo
    // copia): lo scudo ferma la linea, ma la pedina scudata subisce
    // i danni — l'immunità dello scudo non vale contro il colpo in linea.
    targets.forEach((t) => {
      if (t.alive) applyDamage(S, t, total, spec.atkName, fx, { ignoreShield: true });
    });
    if (shielded && behindShield) {
      pushLog(S, "🛡️ I colpi si fermano sullo scudo di <b>" + shielded.label + "</b>: la pedina scudata subisce i danni e chi sta dietro di lei è salvo.", "o");
    }
  } else if (opt.kind === "multi" && opt.targetIds) {
    // Voci spezzate: stesso tiro su una o entrambe le diagonali davanti.
    opt.targetIds.forEach((id) => {
      const t = piece(S, id);
      if (t && t.alive) applyDamage(S, t, total, spec.atkName, fx);
    });
  } else if (opt.targetId !== undefined) {
    const target = piece(S, opt.targetId);
    if (target && target.alive) {
      const res = applyDamage(S, target, total, spec.atkName, fx);
      if (res.immune && willGrab) {
        pushLog(S, "✊ <b>" + attacker.label + "</b> è atterrata su <b>" + target.label + "</b>, ma è immune: non riesce ad avvinghiarsi e la preda resta libera.");
      }
      if (!res.immune) {
        if (spec.kind === "knight-ranged" && target.alive) {
          if (conditionImmune(target)) {
            pushLog(S, "🧿 Il <b>Talismano resiliente</b> protegge <b>" + target.label + "</b>: la Freccia magica la ferisce ma non può intrappolarla.", "n");
          } else {
            target.trapped = true; target.trappedBy = "Freccia magica";
            fx.sfx.push("trap");
            pushLog(S, "⛓️ <b>" + target.label + "</b> è intrappolato dalla Freccia magica: nel suo turno non potrà muoversi né attaccare.");
          }
        }
        if (spec.kind === "trama" && target.alive) {
          if (conditionImmune(target)) {
            pushLog(S, "🧿 Il <b>Talismano resiliente</b> protegge <b>" + target.label + "</b>: la Trama ipnotica la ferisce ma non può congelarla.", "n");
          } else {
            target.trapped = true; target.trappedBy = "Trama ipnotica";
            fx.sfx.push("trap");
            pushLog(S, "❄️🌀 <b>" + target.label + "</b> è congelato dalla Trama ipnotica: perderà il turno successivo, senza muoversi né attaccare.", "t");
          }
        }
        if (willGrab && target.alive && conditionImmune(target)) {
          pushLog(S, "🧿 Il <b>Talismano resiliente</b> protegge <b>" + target.label + "</b>: subisce i danni ma non può essere afferrata.", "n");
        } else if (willGrab) {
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
        } else if (opt.noGrab) {
          pushLog(S, "🐾 <b>" + attacker.label + "</b> colpisce <b>" + target.label + "</b> da <b>adiacente</b>: solo danni, <b>non afferra</b> e resta dov'è.");
        }
      }
    }
  }
  S.attacked = true;
  if (attacker.alive && attacker.faction === "norvaliss" && attacker.type === "rook") {
    attacker.noMoveNext = true;
    pushLog(S, "🔋 Lo sparo potente del <b>Cap titan</b> lo lascia in ricarica: il turno successivo non potrà né muoversi né attaccare.", "n");
  }
  if (attacker.alive && attacker.faction === "norvaliss" && attacker.type === "knight" && !attacker.trapped) {
    // Propulsori: il movimento extra dopo l'attacco c'è solo se il
    // Mecha pegasus non si è già mosso prima (niente doppio movimento).
    if (S.movedId === attacker.id) {
      pushLog(S, "⚙️🚀 <b>Propulsori:</b> il Mecha pegasus si è già mosso prima dell'attacco, quindi ora resta fermo: niente doppio movimento.", "n");
    } else {
      S.propulsoriId = attacker.id;
    }
  }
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
  if (S.pendingSacrifices.length) {
    // Il turno non passa finché il difensore non sceglie il sacrificio.
    S.pendingEndTurn = true;
    S.deadline = null;
    return;
  }
  alivePieces(S, cur).forEach((p) => {
    if (p.trapped) {
      p.trapped = false;
      pushLog(S, "⛓️ <b>" + p.label + "</b> si libera da " + (p.trappedBy ?? "Freccia magica") + ".");
      p.trappedBy = null;
    }
    // Il divieto di attacco di chi è scappato vale solo per quel turno.
    p.escapedGrab = false;
  });
  S.turn = opponentOf(S, cur);
  if (S.turn === S.first) S.round++;
  S.phase = "move"; S.movedId = null; S.castleIds = null; S.attackerId = null; S.attacked = false;
  S.guardiaUsed = {}; S.abilitiesUsedThisTurn = false; S.undo = null;
  S.incendioUsedId = null; S.pendingEndTurn = false;
  S.forgiatoUsed = {}; S.propulsoriId = null; S.propulsoriActive = false;
  // Ricarica del Cap titan: chi ha sparato nel suo turno scorso in
  // questo turno non si muove né attacca.
  alivePieces(S, S.turn).forEach((p) => {
    p.noMove = !!p.noMoveNext;
    p.noMoveNext = false;
    if (p.noMove) {
      pushLog(S, "🔋 <b>" + p.label + "</b> è in ricarica dopo il Colpo fratturante: in questo turno non può né muoversi né attaccare.", "n");
    }
  });
  refreshShields(S);
  pushLog(S, "— Turno di <b>" + logName(S, S.turn) + "</b> (" + FACTION[S.turn].label + "), round " + S.round + " —", "sys");
  fx.sfx.push("turn:" + S.turn);
  // Ustione di Ronan: 1 danno all'inizio del turno successivo, una
  // sola volta, a chiunque sia stato colpito da Incendio.
  alivePieces(S).filter((p) => p.burned).slice().forEach((p) => {
    if (!p.alive) return;
    p.burned = false;
    pushLog(S, "♨️ L'ustione di Incendio brucia <b>" + p.label + "</b>: 1 danno.", "t");
    fx.sfx.push("fire");
    applyDamage(S, p, 1, "l'ustione di Incendio", fx);
  });
  if ((S.phase as Phase) === "over") { fx.sfx.push("win"); S.deadline = null; return; }
  if (S.pendingSacrifices.length) { S.deadline = null; return; }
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

  // Colpo mortale in attesa: prima decide il difensore del Trono.
  if (
    S.pendingSacrifices.length &&
    action.type !== "sacrificeChoice" && action.type !== "resign" &&
    action.type !== "rematch"
  ) {
    return fail("Prima la scelta del Grido antico: la creatura marchiata sta per morire, scegli quale pedina alleata sacrificare per salvarla oppure lasciala cadere.");
  }

  switch (action.type) {
    case "rollFirst": {
      if (S.phase !== "setup-roll") return fail("Il dado iniziale è già stato tirato.");
      const [top, bottom] = S.sides;
      const a = rollDie(6), b = rollDie(6);
      S.roll = { oscuri: 0, bestie: 0, trono: 0, norvaliss: 0 };
      S.roll[top] = a; S.roll[bottom] = b;
      fx.sfx.push("dice", "dice-land");
      if (a === b) {
        pushLog(S, "🎲 Dado iniziale: " + a + " contro " + b + " — pareggio, si ritira.", "sys");
      } else {
        S.first = a > b ? top : bottom;
        S.turn = S.first;
        // Lo Specchio del Caos esiste solo se le Bestie sono in campo.
        S.phase = S.sides.includes("bestie") ? "setup-mirror" : "move";
        pushLog(S, `🎲 Dado iniziale: ${FACTION[top].short} ${a}, ${FACTION[bottom].short} ${b}. Prima mossa a <b>${logName(S, S.first)}</b> (${FACTION[S.first].label}).`, "sys");
        fx.sfx.push("success");
        if (S.phase === "move") {
          pushLog(S, "— Turno di <b>" + logName(S, S.turn) + "</b> (" + FACTION[S.turn].label + "), round 1 —", "sys");
          startTurnTimer(S);
        }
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
      if (S.incendioUsedId !== null && S.turn === actor) {
        return fail("Ronan ha già attaccato con Incendio in questo turno: non può più muoversi, né lui né un'altra pedina. Se si muove prima, poi può attaccare.");
      }
      if (!myTurn || S.phase !== "move") return fail("Non è il tuo momento di muoverti.");
      const p = piece(S, action.pieceId);
      if (!p || !p.alive || p.faction !== actor) return fail("Pedina non valida.");
      if (S.propulsoriActive && p.id !== S.propulsoriId) {
        return fail("Coi Propulsori può muoversi solo il Mecha pegasus che ha attaccato.");
      }
      const m = movesFor(S, p).find((mv) => mv.r === action.r && mv.c === action.c);
      if (!m) return fail("Mossa non consentita per questa pedina.");
      const wasPropulsori = S.propulsoriActive;
      doMove(S, p, m, fx);
      if (wasPropulsori) {
        S.propulsoriActive = false;
        S.propulsoriId = null;
        pushLog(S, "⚙️🚀 I <b>Propulsori</b> portano il Mecha pegasus in " + sqName(p.r, p.c) + " dopo l'attacco.", "n");
      }
      break;
    }
    case "skipMove": {
      if (!myTurn || S.phase !== "move") return fail("Non puoi saltare il movimento ora.");
      if (S.propulsoriActive) {
        // Rinuncia al movimento extra dei Propulsori.
        S.propulsoriActive = false;
        S.propulsoriId = null;
        S.phase = "action";
        fx.sfx.push("click");
        break;
      }
      S.phase = "action";
      S.attackerId = S.incendioUsedId;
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
      if (S.incendioUsedId === p.id) return fail("Ronan ha già usato Incendio in questo turno.");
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
      if (attacker.faction === "trono" && attacker.type === "knight") {
        return fail("Ronan attacca con Incendio: scegli una casella a L da incendiare.");
      }
      const wantId = action.attackId ?? "primary";
      const opt = attackOptions(S, attacker).find(
        (o) => o.r === action.r && o.c === action.c && o.attackId === wantId,
      );
      if (!opt) return fail("Bersaglio fuori portata per questo attacco.");
      dice = doAttack(S, attacker, opt, fx);
      if ((S.phase as Phase) === "over") fx.sfx.push("win");
      break;
    }
    case "incendio": {
      if (!myTurn) return fail("Non è il tuo turno.");
      if (actor !== "trono") return fail("Solo Ronan delle fiamme usa Incendio.");
      if (S.attacked || S.incendioUsedId !== null) return fail("Incendio è già stato usato in questo turno.");
      const ronan = piece(S, action.pieceId);
      if (!ronan || !ronan.alive || ronan.faction !== "trono" || ronan.type !== "knight") {
        return fail("Ronan delle fiamme non valido.");
      }
      if (S.phase === "action") {
        // Dopo il movimento: deve essere Ronan ad aver mosso, oppure
        // nessuno si è mosso e Ronan è l'attaccante scelto.
        const allowed = S.movedId === ronan.id ||
          (S.movedId === null && S.attackerId === ronan.id);
        if (!allowed) return fail("Dopo il movimento Incendio lo usa Ronan solo se si è mosso lui, o se nessuno si è mosso.");
      }
      const opt = incendioOptions(S, ronan).find((o) => o.r === action.r && o.c === action.c);
      if (!opt) return fail("Scegli una casella a L da Ronan da incendiare.");
      const beforeMove = S.phase === "move";
      pushLog(S, `🩸🔥 <b>Ronan delle fiamme</b> usa <b>Incendio</b> ${beforeMove ? "prima di muoversi, quindi in questo turno non si muove più" : "dopo il movimento"}: le fiamme corrono su tutta la L verso ${sqName(opt.r, opt.c)} e colpiscono <b>tutte le pedine</b> sulle sue 3 caselle!`, "t");
      fx.sfx.push("incendio", "dice-land");
      const targets = opt.targetIds
        .map((id) => piece(S, id))
        .filter((q): q is Piece => !!q && q.alive);
      if (!targets.length) pushLog(S, "🔥 Le fiamme lambiscono caselle vuote: nessuno viene colpito.", "t");
      targets.forEach((t) => {
        if (!t.alive) return;
        const res = applyDamage(S, t, 2, "Incendio", fx);
        if (!res.immune && t.alive && conditionImmune(t)) {
          pushLog(S, "🧿 Il <b>Talismano resiliente</b> protegge <b>" + t.label + "</b>: le fiamme la feriscono ma non possono ustionarla.", "n");
        } else if (!res.immune && t.alive) {
          t.burned = true;
          pushLog(S, `♨️ <b>${t.label}</b> è ustionato: subirà 1 danno all'inizio del turno successivo.`, "t");
        }
      });
      S.attacked = true;
      S.incendioUsedId = ronan.id;
      S.abilitiesUsedThisTurn = true;
      S.attackerId = ronan.id;
      // Attaccare prima di muoversi consuma il movimento del turno:
      // si passa alla fase azione e nessuno può più muoversi.
      // Muoversi prima, invece, lascia Ronan libero di attaccare dopo.
      if (beforeMove && (S.phase as Phase) !== "over") S.phase = "action";
      dice = {
        faces: [2], sides: 0, fixed: true, label: "Incendio · fissi",
        total: 2, bonus: 0, seq: S.seq + 1,
      };
      refreshShields(S);
      if ((S.phase as Phase) === "over") fx.sfx.push("win");
      break;
    }
    case "sacrificeChoice": {
      const pending = S.pendingSacrifices[0];
      if (!pending) return fail("Nessuna scelta di sacrificio in attesa.");
      if (actor !== pending.faction) {
        return fail("La scelta del Grido antico spetta al giocatore del Trono di Sangue e Sogni.");
      }
      if (action.accept && pending.victimId === pending.markedId) {
        if (action.sacrificeId === undefined) {
          return fail("Scegli quale pedina alleata sacrificare per salvare la creatura marchiata: deve essere diversa da lei e non un'Anima inafferrabile.");
        }
        if (!sacrificeCandidates(S, pending).some((p) => p.id === action.sacrificeId)) {
          return fail("Quella pedina non può essere sacrificata: serve un alleato vivo, diverso dalla creatura marchiata e che non sia un'Anima inafferrabile.");
        }
      }
      if (!resolveSacrifice(S, action.accept, fx, action.sacrificeId)) {
        return fail("Scelta del Grido antico non valida.");
      }
      if ((S.phase as Phase) === "over") { fx.sfx.push("win"); break; }
      if (!S.pendingSacrifices.length) {
        if (S.pendingEndTurn) {
          S.pendingEndTurn = false;
          endTurn(S, false, fx);
        } else if (S.phase === "move" || S.phase === "action") {
          // La clessidra riparte per chi deve ancora agire.
          startTurnTimer(S);
        }
      }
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
      fx.sfx.push("shield-remove");
      break;
    }
    case "kingPower": {
      if (!myTurn) return fail("Non è il tuo turno.");
      if (S.kingPowerUsed[actor]) return fail("Il Potere del Re è già stato usato.");
      const target = piece(S, action.targetId);
      if (!target || !target.alive || target.faction !== actor) return fail("Pedina non valida.");
      if (actor === "bestie" && target.type === "king") return fail("Il legame va creato con un alleato, non col Re stesso.");
      if (actor === "trono" && target.type === "pawn") return fail("Il Grido antico non può marchiare un'Anima inafferrabile: scegli un'altra creatura.");
      if (actor === "trono" && target.type === "king") return fail("Il Grido antico marchia un alleato, non il Signore di Sanguesogno stesso.");
      if (actor === "norvaliss" && target.type === "king") return fail("Il Re assolutista dona i PF a un alleato qualsiasi, non a se stesso.");
      S.kingPowerUsed[actor] = true; S.abilitiesUsedThisTurn = true;
      if (actor === "oscuri") {
        target.bonusDmg += 3;
        pushLog(S, "👑 <b>Luna urlante</b> benedice <b>" + target.label + "</b>: +3 danni permanenti!", "o");
      } else if (actor === "bestie") {
        S.linkAllyId = target.id;
        pushLog(S, "👑🔗 <b>" + target.label + "</b> è ora legato al Re agghiacciante: condivideranno i danni.", "b");
      } else if (actor === "norvaliss") {
        target.hp += 3;
        pushLog(S, "👑⚙️ Il <b>Re assolutista</b> dona la sua essenza a <b>" + target.label + "</b>: +3 PF → " + target.hp + " PF.", "n");
        fx.sfx.push("heal");
      } else {
        S.markedId = target.id;
        pushLog(S, `👑🩸 Un <b>grido antico</b> risuona: <b>${target.label}</b> è marchiato. Quando starà per morire, potrai sacrificare un'altra pedina alleata diversa da lei, che non sia un'Anima inafferrabile, per salvarla a 1 PF.`, "t");
      }
      fx.sfx.push("kingpower:" + actor);
      kingPaysCost(S, actor, fx);
      if (S.phase === "over") fx.sfx.push("win");
      break;
    }
    case "paralyze": {
      if (!myTurn) return fail("Non è il tuo turno.");
      if (actor !== "norvaliss") return fail("Solo il FORGIATO usa la Stretta paralizzante.");
      const forg = piece(S, action.forgiatoId);
      const target = piece(S, action.targetId);
      if (!forg || !forg.alive || forg.faction !== "norvaliss" || forg.type !== "bishop") return fail("FORGIATO non valido.");
      if (forg.trapped) return fail("Il FORGIATO è bloccato: in questo turno non può agire.");
      if (forg.grabbedBy !== null) return fail("Il FORGIATO è nella presa della Bestia rituale: non può usare la Stretta.");
      if (S.forgiatoUsed[String(forg.id)]) return fail("Questo FORGIATO ha già usato la Stretta paralizzante in questo turno: può bersagliare un nuovo target ogni suo turno.");
      if (!target || !target.alive || target.faction === actor) return fail("Bersaglio non valido.");
      if (Math.abs(target.r - forg.r) !== 1 || Math.abs(target.c - forg.c) !== 1) {
        return fail("La Stretta paralizzante tocca solo un avversario in mischia in diagonale.");
      }
      S.forgiatoUsed[String(forg.id)] = true;
      S.abilitiesUsedThisTurn = true;
      const imm = isImmune(S, target);
      if (imm) {
        pushLog(S, "✨ <b>" + target.label + "</b> è immune (" + imm + "): la Stretta paralizzante non la tocca.");
        fx.sfx.push("immune");
      } else if (conditionImmune(target)) {
        pushLog(S, "🧿 Il <b>Talismano resiliente</b> protegge <b>" + target.label + "</b>: non può essere paralizzata.", "n");
        fx.sfx.push("immune");
      } else {
        target.trapped = true;
        target.trappedBy = "Stretta paralizzante";
        pushLog(S, "⚙️⛓️ <b>Stretta paralizzante!</b> Il FORGIATO paralizza <b>" + target.label + "</b> per un turno: non potrà muoversi né attaccare. Il FORGIATO può ancora attaccare un altro sull'altra diagonale o lo stesso paralizzato.", "n");
        fx.sfx.push("paralyze");
      }
      break;
    }
    case "propulsori": {
      if (!myTurn || S.phase !== "action" || !S.attacked) return fail("I Propulsori si usano dopo l'attacco del Mecha pegasus.");
      if (actor !== "norvaliss") return fail("Solo il Mecha pegasus ha i Propulsori.");
      if (S.propulsoriActive) return fail("I Propulsori sono già attivi.");
      const peg = S.propulsoriId !== null ? piece(S, S.propulsoriId) : undefined;
      if (!peg || !peg.alive || peg.faction !== actor || peg.type !== "knight") {
        return fail("Nessun Mecha pegasus può muoversi coi Propulsori ora.");
      }
      if (peg.trapped) return fail("Il Mecha pegasus è bloccato: niente Propulsori in questo turno.");
      if (peg.grabbedBy !== null) return fail("Il Mecha pegasus è nella presa della Bestia rituale: niente Propulsori.");
      if (S.movedId === peg.id) return fail("Il Mecha pegasus si è già mosso prima dell'attacco: niente doppio movimento.");
      S.propulsoriActive = true;
      S.phase = "move";
      pushLog(S, "⚙️🚀 <b>Propulsori!</b> Il Mecha pegasus può muoversi ancora dopo l'attacco, col normale salto a L.", "n");
      fx.sfx.push("magic");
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
      S.winner = opponentOf(S, actor);
      S.phase = "over";
      S.deadline = null;
      pushLog(S, "🏳️ <b>" + logName(S, actor) + "</b> (" + FACTION[actor].label + ") si arrende. Vittoria a <b>" + logName(S, S.winner) + "</b>!", "sys");
      fx.sfx.push("win");
      break;
    }
    case "rematch": {
      const fresh = freshState(S.names, S.timerOn, S.sides);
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
