// Collezionabili di Project Fantàsia — catalogo condiviso client/server.
// Tutto è solo estetico: nessun oggetto cambia regole, danni o dadi.
// Si sblocca giocando (XP del Pass Battaglia e imprese), mai pagando.
// Due progressioni distinte: il Pass Battaglia avanza allo stesso modo
// a difficoltà Normale e giocando con amici (online o stesso schermo);
// la difficoltà Eroica ha in più il Sentiero Eroico, con collezionabili
// esclusivi che si sbloccano solo battendo il computer in Eroica.

export type CosmeticCategory =
  | "skinOscuri" | "skinBestie" | "skinTrono" | "skinNorvaliss" | "board" | "dice" | "effect"
  | "relic" | "title" | "frame" | "emote" | "portrait" | "banner" | "aura"
  | "cardback" | "victory" | "music";

export type Requirement =
  | { kind: "free" }
  | { kind: "level"; n: number }
  | { kind: "wins"; n: number }
  | { kind: "games"; n: number }
  | { kind: "captures"; n: number }
  | { kind: "heroicWins"; n: number };

export interface CosmeticItem {
  id: string;
  category: CosmeticCategory;
  name: string;
  desc: string;
  icon: string;
  rarity: "comune" | "rara" | "epica" | "leggendaria" | "reliquia" | "eroica";
  req: Requirement;
  /** filtro CSS applicato all'artwork (skin e reliquie) */
  filter?: string;
  /** frasi del pacchetto emote */
  phrases?: string[];
  /** colori principali per anteprime e varianti generate dal tema */
  accent?: string;
  accent2?: string;
  /** artwork usato dai ritratti profilo */
  artFaction?: "oscuri" | "bestie" | "trono" | "norvaliss";
  artType?: "pawn" | "rook" | "knight" | "bishop" | "queen" | "king";
}

export interface ProfileStats {
  xp: number;
  games: number;
  wins: number;
  onlineGames: number;
  onlineWins: number;
  heroicGames: number;
  heroicWins: number;
  captures: number;
  /**
   * Profilo del Creatore del gioco: ha già tutto, di qualsiasi
   * fazione anche futura. Lo sblocco è dinamico (vedi isUnlocked e
   * allCardsOwned): ogni nuovo oggetto o carta aggiunto al catalogo
   * risulta suo da subito, senza requisiti. Tutti gli altri
   * giocatori sbloccano giocando e livellando il Pass Battaglia.
   */
  creator?: boolean;
}

export const SEASON_NAME = "Stagione I · Luna di Sangue";
export const PASS_MAX_LEVEL = 30;
export const XP_PER_LEVEL = 100;

export function levelOf(xp: number): number {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
}

/**
 * Livello mostrato del Pass Battaglia: per il Creatore è sempre il
 * massimo della stagione in corso (anche se in futuro il Pass
 * crescerà), per gli altri è quello guadagnato con gli XP.
 */
export function effectiveLevel(s: ProfileStats): number {
  const earned = levelOf(s.xp);
  return s.creator ? Math.max(earned, PASS_MAX_LEVEL) : earned;
}

/* ---- Sentiero Eroico: progressione unica della difficoltà Eroica ----
   Avanza solo con le vittorie contro il computer in Eroica: né la
   Normale né le partite con amici possono sbloccare i suoi premi. */
export const HEROIC_MILESTONES = [1, 2, 3, 5, 7, 10, 15, 20, 25, 30] as const;
export const HEROIC_MAX_WINS = 30;

export function heroicRank(heroicWins: number, creator = false): number {
  if (creator) return HEROIC_MILESTONES.length;
  return HEROIC_MILESTONES.filter((n) => heroicWins >= n).length;
}

export function nextHeroicMilestone(heroicWins: number): number | null {
  return HEROIC_MILESTONES.find((n) => heroicWins < n) ?? null;
}

/** Oggetto esclusivo del Sentiero Eroico (mai dal Pass Battaglia). */
export function isHeroicItem(item: CosmeticItem): boolean {
  return item.req.kind === "heroicWins";
}

export const CATEGORY_LABEL: Record<CosmeticCategory, string> = {
  skinOscuri: "Skin Oscuri",
  skinBestie: "Skin Bestie del Caos",
  skinTrono: "Skin Trono di Sangue e Sogni",
  skinNorvaliss: "Skin Norvaliss",
  board: "Campo di battaglia",
  dice: "Dadi",
  effect: "Effetti di battaglia",
  relic: "Reliquie — il Cristallo",
  title: "Titoli",
  frame: "Cornici",
  emote: "Frasi ed emote",
  portrait: "Ritratti profilo",
  banner: "Stendardi personali",
  aura: "Aure delle pedine",
  cardback: "Retri delle carte",
  victory: "Effetti di vittoria",
  music: "Musiche ambient",
};

const it = (
  category: CosmeticCategory, id: string, name: string, desc: string,
  icon: string, rarity: CosmeticItem["rarity"], req: Requirement,
  extra?: Partial<CosmeticItem>,
): CosmeticItem => ({ id, category, name, desc, icon, rarity, req, ...extra });

export const CATALOG: CosmeticItem[] = [
  /* ---- Skin Oscuri ---- */
  it("skinOscuri", "classica", "Oscuri classici", "Gli artwork originali dei guardiani del Cristallo.", "🌑", "comune", { kind: "free" }),
  it("skinOscuri", "luna-piena", "Luna Piena", "Argento lunare e bagliore freddo su ogni pedina oscura.", "🌕", "rara", { kind: "level", n: 3 },
    { filter: "brightness(1.28) saturate(.55) hue-rotate(-18deg) contrast(1.05)" }),
  it("skinOscuri", "spettro", "Spettro", "Pedine spettrali, pallide come anime del varco.", "👻", "epica", { kind: "level", n: 8 },
    { filter: "brightness(1.45) saturate(.18) hue-rotate(28deg) contrast(.92)" }),
  it("skinOscuri", "cattedrale", "Cattedrale", "Vetrate gotiche e oro antico: gli Oscuri come santi di pietra.", "⛪", "leggendaria", { kind: "level", n: 14 },
    { filter: "saturate(1.55) hue-rotate(24deg) brightness(1.12) contrast(1.12)" }),

  /* ---- Skin Bestie ---- */
  it("skinBestie", "classica", "Bestie classiche", "Gli artwork originali degli invasori dal varco.", "🔥", "comune", { kind: "free" }),
  it("skinBestie", "brace", "Brace", "Brace viva sotto la pelle: le Bestie ardono di più.", "♨️", "rara", { kind: "level", n: 4 },
    { filter: "saturate(1.7) brightness(1.16) hue-rotate(-12deg) contrast(1.08)" }),
  it("skinBestie", "sangue", "Sangue", "Rosso cupo da Luna di Sangue, per la stagione in corso.", "🩸", "epica", { kind: "level", n: 9 },
    { filter: "hue-rotate(-38deg) saturate(1.9) brightness(.94) contrast(1.14)" }),
  it("skinBestie", "abisso", "Abisso", "Nero profondo e viola del vuoto: le Bestie dell'abisso.", "🕳️", "leggendaria", { kind: "level", n: 15 },
    { filter: "brightness(.72) saturate(1.25) hue-rotate(52deg) contrast(1.22)" }),

  /* ---- Skin Trono di Sangue e Sogni ---- */
  it("skinTrono", "classica", "Trono classico", "Gli artwork originali delle fate malvagie Unseelie: bronzo, oro e occhi azzurri.", "🩸", "comune", { kind: "free" }),
  it("skinTrono", "sogno", "Sogno pallido", "Bagliore onirico e capelli di luna sulle pedine del Trono.", "🌙", "rara", { kind: "level", n: 5 },
    { filter: "brightness(1.24) saturate(.72) hue-rotate(18deg) contrast(1.04)" }),
  it("skinTrono", "sanguesogno", "Sanguesogno", "Rosso cupo e oro antico, come il marchio del Grido antico.", "🩸", "epica", { kind: "level", n: 10 },
    { filter: "hue-rotate(-24deg) saturate(1.75) brightness(.98) contrast(1.14)" }),
  it("skinTrono", "abisso-fata", "Abisso della Fata", "Viola abissale e luce psichica della Fata degli abissi.", "🌀", "leggendaria", { kind: "level", n: 16 },
    { filter: "brightness(.86) saturate(1.45) hue-rotate(46deg) contrast(1.2)" }),

  /* ---- Skin Norvaliss ---- */
  it("skinNorvaliss", "classica", "Norvaliss classica", "Gli artwork originali dell'Impero magitecnico: acciaio, ottone e circuiti ciano.", "⚙️", "comune", { kind: "free" }),
  it("skinNorvaliss", "circuiti", "Circuiti Vivi", "I circuiti ciano pulsano più forte sulle armature magitecniche.", "🔌", "rara", { kind: "level", n: 6 },
    { filter: "brightness(1.16) saturate(1.5) hue-rotate(14deg) contrast(1.08)" }),
  it("skinNorvaliss", "cremisi", "Cremisi Imperiale", "Rosso cremisi e oro antico, i colori della Regina Cremisi.", "♦️", "epica", { kind: "level", n: 11 },
    { filter: "hue-rotate(-52deg) saturate(1.8) brightness(1.02) contrast(1.14)" }),
  it("skinNorvaliss", "archivio", "Archivio Centrale", "Luce fredda da sala macchine: Norvaliss come la vede l'Archivio.", "🗄️", "leggendaria", { kind: "level", n: 17 },
    { filter: "brightness(1.22) saturate(.62) hue-rotate(28deg) contrast(1.16)" }),

  /* ---- Campo ---- */
  it("board", "torre", "Luna di Sangue", "Castello gotico sotto la luna piena: marmo nero e oro lucido, rose rosse, torce e nebbia. L'ambiente cambia con la fazione di turno.", "🌹", "comune", { kind: "free" }),
  it("board", "cattedrale", "Cattedrale Gotica", "Caselle di marmo e vetrata, rosone più luminoso.", "🪟", "rara", { kind: "level", n: 5 }),
  it("board", "foresta", "Foresta del Caos", "Verde putrido e radici: il varco ha invaso la foresta.", "🌲", "epica", { kind: "level", n: 10 }),
  it("board", "sanguesogno", "Corte di Sanguesogno", "La corte delle fate Unseelie: bronzo antico, sangue e sogni.", "🩸", "epica", { kind: "level", n: 13 }),
  it("board", "nuvole", "Fortezza tra le Nuvole", "Pietra chiara e cielo d'alba sopra le nuvole.", "☁️", "epica", { kind: "level", n: 16 }),
  it("board", "fiamme", "Regno in Fiamme", "Il campo brucia: caselle di brace e cenere.", "🌋", "leggendaria", { kind: "level", n: 20 }),

  /* ---- Dadi ---- */
  it("dice", "gotici", "Dadi gotici", "Avorio e oro, i dadi del destino classici.", "🎲", "comune", { kind: "free" }),
  it("dice", "luna", "Dadi della Luna", "Argento lunare con numeri viola.", "🌙", "rara", { kind: "level", n: 2 }),
  it("dice", "brace", "Dadi di Brace", "Neri come carbone, numeri di brace viva.", "🔥", "rara", { kind: "level", n: 6 }),
  it("dice", "cristallo", "Dadi di Cristallo", "Viola traslucido, come schegge del Cristallo.", "💎", "epica", { kind: "level", n: 12 }),
  it("dice", "sanguesogno", "Dadi di Sanguesogno", "Bronzo antico e sangue rappreso, numeri d'oro e occhi azzurri.", "🩸", "epica", { kind: "level", n: 14 }),
  it("dice", "vuoto", "Dadi del Vuoto", "Nero assoluto e oro: il vuoto tira i dadi.", "🌀", "leggendaria", { kind: "level", n: 18 }),

  /* ---- Effetti ---- */
  it("effect", "classico", "Effetti classici", "Scintille d'oro quando una pedina cade.", "✦", "comune", { kind: "free" }),
  it("effect", "scintille", "Scintille lunari", "Cadute e atterraggi in polvere di luna.", "☾", "rara", { kind: "level", n: 4 }),
  it("effect", "brace", "Brace ardente", "Ogni caduta è un'esplosione di brace.", "🔥", "rara", { kind: "level", n: 7 }),
  it("effect", "anime", "Anime liberate", "Le pedine cadute salgono come anime.", "👻", "epica", { kind: "level", n: 11 }),
  it("effect", "sogni", "Sogni infranti", "Le pedine cadute si dissolvono in sogni del Trono.", "🌙", "epica", { kind: "level", n: 15 }),
  it("effect", "portale", "Portale del Caos", "Il varco si apre a ogni caduta.", "🌀", "leggendaria", { kind: "level", n: 17 }),

  /* ---- Reliquie: varianti del Cristallo, le più rare ---- */
  it("relic", "fantasia", "Cristallo di Fantàsia", "La scheggia arcana degli Antichi, cuore del mondo.", "💎", "reliquia", { kind: "free" }),
  it("relic", "sangue", "Cristallo di Sangue", "Rosso come la luna della stagione: si guadagna con la costanza.", "🩸", "reliquia", { kind: "games", n: 25 },
    { filter: "hue-rotate(118deg) saturate(1.9) brightness(1.02) contrast(1.1)" }),
  it("relic", "spettrale", "Cristallo Spettrale", "Pallido e freddo, custodito da chi vince spesso.", "👻", "reliquia", { kind: "wins", n: 15 },
    { filter: "brightness(1.5) saturate(.22) hue-rotate(40deg) contrast(.94)" }),
  it("relic", "vuoto", "Cristallo del Vuoto", "Nero e oro, premio di chi completa il Pass Battaglia.", "🕳️", "reliquia", { kind: "level", n: 20 },
    { filter: "brightness(.62) saturate(1.5) hue-rotate(58deg) contrast(1.3)" }),
  it("relic", "eterno", "Cristallo Eterno", "La reliquia suprema: solo per le leggende di Fantàsia.", "♾️", "reliquia", { kind: "wins", n: 40 },
    { filter: "hue-rotate(-72deg) saturate(2) brightness(1.3) contrast(1.08)" }),

  /* ---- Titoli ---- */
  it("title", "novizio", "Novizio del Varco", "Il primo titolo di chi entra a Fantàsia.", "🌱", "comune", { kind: "free" }),
  it("title", "guardiano", "Guardiano del Cristallo", "Per chi ha difeso il Cristallo vincendo.", "🛡️", "rara", { kind: "wins", n: 5 }),
  it("title", "signore-caos", "Signore del Caos", "Dieci vittorie: il caos ti riconosce.", "😈", "epica", { kind: "wins", n: 10 }),
  it("title", "mietitore", "Mietitore", "Settantacinque pedine nemiche abbattute.", "⚔️", "epica", { kind: "captures", n: 75 }),
  it("title", "sovrano-sogni", "Sovrano dei Sogni", "Sentiero Eroico: tre vittorie in Eroica e il Trono ti riconosce.", "🩸", "eroica", { kind: "heroicWins", n: 3 }),
  it("title", "erede-sanguesogno", "Erede di Sanguesogno", "Quindici vittorie: la corte Unseelie ti riconosce come erede del Trono.", "⚜️", "epica", { kind: "wins", n: 15 }),
  it("title", "leggenda", "Leggenda di Fantàsia", "Pass Battaglia completato: il tuo nome è leggenda.", "👑", "leggendaria", { kind: "level", n: 20 }),

  /* ---- Cornici ---- */
  it("frame", "argento", "Cornice d'argento", "Argento semplice intorno al tuo ritratto.", "🩶", "comune", { kind: "free" }),
  it("frame", "oro", "Cornice d'oro gotico", "Oro antico e punte gotiche.", "🏵️", "rara", { kind: "level", n: 6 }),
  it("frame", "brace", "Cornice di brace", "Cinque vittorie, in Normale o con amici: la brace ti incornicia.", "🔥", "epica", { kind: "wins", n: 5 }),
  it("frame", "luna", "Cornice lunare", "Argento lunare con falce e stelle.", "🌙", "epica", { kind: "level", n: 13 }),
  it("frame", "trono", "Cornice del Trono", "Bronzo antico e sangue, come l'armatura delle fate Unseelie.", "🩸", "epica", { kind: "level", n: 17 }),
  it("frame", "cristallo", "Cornice di Cristallo", "Schegge viola intorno al ritratto.", "💎", "leggendaria", { kind: "level", n: 19 }),
  it("frame", "norvaliss", "Cornice Magitecnica", "Acciaio, ottone e circuiti ciano intorno al ritratto.", "⚙️", "epica", { kind: "level", n: 18 },
    { accent: "#4fd8c8", accent2: "#06231f" }),

  /* ---- Frasi ed emote ---- */
  it("emote", "classiche", "Frasi classiche", "Le frasi di base da lanciare in partita.", "💬", "comune", { kind: "free" },
    { phrases: ["👏 Bella mossa!", "😈 Il Cristallo sarà mio!", "🌑 La luna ci guarda…", "🔥 Brucia!"] }),
  it("emote", "regine", "Voci delle Regine", "Le frasi della Regina oscura, della Signora dei mostri e della Fata degli abissi.", "👑", "epica", { kind: "level", n: 9 },
    { phrases: ["🌑 «Lo custodisco da millenni…»", "🔥 «Le Bestie sono arrivate!»", "☾ «Non lascerò che ce lo strappino!»", "😈 «Vengano pure!»", "🌀 «Dormi… la trama è già tessuta.»"] }),
  it("emote", "trono", "Voci del Trono", "Le frasi delle fate malvagie Unseelie.", "🩸", "epica", { kind: "level", n: 12 },
    { phrases: ["🩸 «Il Trono di Sangue e Sogni non perdona.»", "🌙 «Dormi… e non svegliarti.»", "🎭 «Inganno finale!»", "🔥 «Ronan, incendia la L!»"] }),
  it("emote", "norvaliss", "Voci di Norvaliss", "Le frasi dell'Impero magitecnico e del suo Archivio Centrale.", "⚙️", "epica", { kind: "level", n: 12 },
    { phrases: ["⚙️ «Non serve distruggere ciò che si può riscrivere.»", "🗄️ «La realtà è una riga di codice. E noi siamo il linguaggio.»", "🔋 «L'Archivio ha calcolato tutto.»", "♦️ «Ora.»"] }),
  it("emote", "leggendarie", "Frasi leggendarie", "Per chiudere le partite con stile.", "🏆", "leggendaria", { kind: "level", n: 18 },
    { phrases: ["♾️ «Fantàsia è mia.»", "💎 «Il Cristallo ha scelto.»", "⚔️ «Per tutto ciò che ci hanno tolto… finiscilo!»", "👑 «Inginocchiati.»"] }),

  /* ---- Espansione collezione: Pass fino al livello 30 ---- */
  it("skinOscuri", "aurora", "Aurora del Varco", "Verde aurora e argento freddo sulle armature degli Oscuri.", "🌌", "epica", { kind: "level", n: 21 },
    { filter: "brightness(1.18) saturate(1.35) hue-rotate(72deg) contrast(1.08)", accent: "#5eead4", accent2: "#134e4a" }),
  it("skinOscuri", "eclissi", "Eclissi Totale", "Nero, viola e un bordo di luce rossa: gli Oscuri durante l'eclissi.", "🌑", "leggendaria", { kind: "level", n: 27 },
    { filter: "brightness(.78) saturate(1.65) hue-rotate(-42deg) contrast(1.28)", accent: "#fb7185", accent2: "#2e1065" }),
  it("skinBestie", "cenere", "Cenere Viva", "Grigio cenere con venature incandescenti sotto la pelle.", "🌋", "epica", { kind: "level", n: 22 },
    { filter: "brightness(.92) saturate(.72) hue-rotate(-18deg) contrast(1.24)", accent: "#fdba74", accent2: "#292524" }),
  it("skinBestie", "inferno", "Inferno Primordiale", "Le Bestie come apparvero la prima notte del varco.", "😈", "leggendaria", { kind: "level", n: 28 },
    { filter: "brightness(1.08) saturate(2.15) hue-rotate(-28deg) contrast(1.22)", accent: "#f97316", accent2: "#450a0a" }),
  it("skinTrono", "maschera", "Maschera di Corte", "Porcellana, bronzo e occhi azzurri da ballo Unseelie.", "🎭", "epica", { kind: "level", n: 23 },
    { filter: "brightness(1.3) saturate(.58) hue-rotate(12deg) contrast(1.1)", accent: "#fde68a", accent2: "#581c87" }),
  it("skinTrono", "corte-eterna", "Corte Eterna", "Oro antico e sangue luminoso per la corte che non dorme mai.", "⚜️", "leggendaria", { kind: "level", n: 29 },
    { filter: "brightness(1.14) saturate(1.9) hue-rotate(-16deg) contrast(1.18)", accent: "#fbbf24", accent2: "#500724" }),
  it("skinNorvaliss", "forgia", "Forgia Imperiale", "Acciaio incandescente e circuiti in sovraccarico.", "🏭", "epica", { kind: "level", n: 24 },
    { filter: "brightness(1.1) saturate(1.85) hue-rotate(-30deg) contrast(1.2)", accent: "#fb923c", accent2: "#06231f" }),
  it("skinNorvaliss", "ingranaggio-divino", "Ingranaggio Divino", "Oro, cremisi e luce ciano: la macchina perfetta di Norvaliss.", "⚙️", "leggendaria", { kind: "level", n: 30 },
    { filter: "brightness(1.2) saturate(1.9) hue-rotate(-8deg) contrast(1.22)", accent: "#4fd8c8", accent2: "#3d0a18" }),

  it("board", "biblioteca", "Biblioteca degli Antichi", "Pergamena, inchiostro viola e legno scuro tra gli scaffali del Cristallo.", "📚", "epica", { kind: "level", n: 21 },
    { accent: "#e7d8b7", accent2: "#3b2f2f" }),
  it("board", "palude", "Palude dei Sogni", "Acqua verde, nebbia e lucciole dove i sogni marciscono.", "🪷", "epica", { kind: "level", n: 24 },
    { accent: "#bbf7d0", accent2: "#14532d" }),
  it("board", "primordiale", "Regno del Cristallo Primordiale", "Ametista, oro e luce galattica: il campo definitivo del Pass.", "💎", "leggendaria", { kind: "level", n: 30 },
    { accent: "#ddd6fe", accent2: "#2e1065" }),

  it("dice", "osso", "Dadi d'Osso", "Osso antico inciso a mano, numeri neri come inchiostro.", "🦴", "rara", { kind: "level", n: 21 },
    { accent: "#fef3c7", accent2: "#44403c" }),
  it("dice", "runici", "Dadi Runici", "Pietra nera e rune azzurre che brillano a ogni tiro.", "ᚱ", "epica", { kind: "level", n: 25 },
    { accent: "#7dd3fc", accent2: "#0c1a2e" }),
  it("dice", "eterni", "Dadi Eterni", "Oro e vuoto cosmico: sembrano tirare da soli.", "♾️", "leggendaria", { kind: "level", n: 29 },
    { accent: "#fde68a", accent2: "#090514" }),

  it("effect", "foglie", "Foglie del Varco", "Foglie luminose si sollevano quando una pedina cade.", "🍃", "rara", { kind: "level", n: 21 },
    { accent: "#86efac", accent2: "#14532d" }),
  it("effect", "fulmini", "Fulmini Arcani", "Scariche azzurre segnano cadute e atterraggi.", "⚡", "epica", { kind: "level", n: 24 },
    { accent: "#7dd3fc", accent2: "#172554" }),
  it("effect", "eclissi", "Eclissi Finale", "Un sole nero ingoia le pedine cadute.", "🌑", "leggendaria", { kind: "level", n: 28 },
    { accent: "#fb7185", accent2: "#1e1b4b" }),

  it("relic", "aurora", "Cristallo Aurora", "Verde e turchese, per chi resta in guerra a lungo.", "🌌", "reliquia", { kind: "games", n: 50 },
    { filter: "hue-rotate(86deg) saturate(1.8) brightness(1.18) contrast(1.08)", accent: "#5eead4", accent2: "#042f2e" }),
  it("relic", "inferno", "Cristallo Eroico Infernale", "Sentiero Eroico: dieci vittorie in Eroica lo hanno temprato nel fuoco.", "😈", "eroica", { kind: "heroicWins", n: 10 },
    { filter: "hue-rotate(132deg) saturate(2.2) brightness(1.05) contrast(1.18)", accent: "#fb923c", accent2: "#450a0a" }),
  it("relic", "primordiale", "Cristallo Primordiale", "Il cuore prima dei mondi: ricompensa del livello 30.", "♾️", "reliquia", { kind: "level", n: 30 },
    { filter: "hue-rotate(-104deg) saturate(2.25) brightness(1.38) contrast(1.12)", accent: "#fde68a", accent2: "#312e81" }),

  it("title", "stratega", "Stratega del Varco", "Dieci partite: hai imparato a leggere la guerra.", "♟️", "rara", { kind: "games", n: 10 }),
  it("title", "duellante", "Duellante di Fantàsia", "Quindici partite, in Normale o con amici: il duello è casa tua.", "⚔️", "epica", { kind: "games", n: 15 }),
  it("title", "cacciatore", "Cacciatore di Re", "Centocinquanta pedine nemiche abbattute.", "🎯", "epica", { kind: "captures", n: 150 }),
  it("title", "incubo", "Incubo Eroico del Computer", "Sentiero Eroico: sette vittorie in Eroica, il computer ti teme.", "⚔️", "eroica", { kind: "heroicWins", n: 7 }),
  it("title", "dio-fantasia", "Dio di Fantàsia", "Livello 30 del Pass: oltre la leggenda.", "♾️", "leggendaria", { kind: "level", n: 30 }),

  it("frame", "smeraldo", "Cornice di Smeraldo", "Smeraldi del varco intorno al ritratto.", "💚", "epica", { kind: "level", n: 21 },
    { accent: "#34d399", accent2: "#022c22" }),
  it("frame", "rubino", "Cornice di Rubino", "Venti vittorie, in Normale o con amici: rubini e oro nero.", "♦️", "epica", { kind: "wins", n: 20 },
    { accent: "#fb7185", accent2: "#450a0a" }),
  it("frame", "primordiale", "Cornice Primordiale", "Ametista cosmica e oro eterno, livello 30.", "♾️", "leggendaria", { kind: "level", n: 30 },
    { accent: "#c4b5fd", accent2: "#2e1065" }),

  it("emote", "guerrieri", "Voci dei Guerrieri", "Frasi da prima linea per tutte e tre le fazioni.", "⚔️", "rara", { kind: "level", n: 21 },
    { phrases: ["⚔️ «Avanzate!»", "🛡️ «Tenete la linea!»", "🎯 «Quel Re è mio.»", "🔥 «Nessuna pietà!»"] }),
  it("emote", "cortigiani", "Voci di Corte", "Eleganza velenosa dalla corte di Sanguesogno.", "🎭", "epica", { kind: "level", n: 25 },
    { phrases: ["🎭 «Che mossa… deliziosa.»", "🌙 «La corte sta guardando.»", "🩸 «Un altro sogno da spezzare.»", "⚜️ «Balliamo, mortale?»"] }),
  it("emote", "apocalisse", "Voci dell'Apocalisse", "Trenta vittorie: le tue frasi suonano come profezie.", "🌋", "leggendaria", { kind: "wins", n: 30 },
    { phrases: ["🌋 «Il varco si spalanca!»", "♾️ «Ogni mondo cade.»", "💎 «Il Cristallo mi ha scelto.»", "👑 «Fine della storia.»"] }),

  /* ---- Ritratti profilo ---- */
  it("portrait", "regina-oscura", "Regina oscura", "Il ritratto classico della guardiana del Cristallo.", "🌑", "comune", { kind: "free" },
    { artFaction: "oscuri", artType: "queen", accent: "#b79cff", accent2: "#241741" }),
  it("portrait", "signora-mostri", "Signora dei mostri", "La Regina delle Bestie come tuo ritratto.", "🔥", "rara", { kind: "level", n: 3 },
    { artFaction: "bestie", artType: "queen", accent: "#ffab6b", accent2: "#431407" }),
  it("portrait", "fata-abissi", "Fata degli abissi", "La Regina del Trono, tra sogni e trama ipnotica.", "🌀", "rara", { kind: "level", n: 5 },
    { artFaction: "trono", artType: "queen", accent: "#ff8fab", accent2: "#500724" }),
  it("portrait", "regina-cremisi", "Regina Cremisi", "La Regina di Norvaliss, col Talismano resiliente, come tuo ritratto.", "♦️", "rara", { kind: "level", n: 7 },
    { artFaction: "norvaliss", artType: "queen", accent: "#4fd8c8", accent2: "#3d0a18" }),
  it("portrait", "re-oscuro", "Re oscuro", "Otto vittorie per portare il volto del Re oscuro.", "👑", "epica", { kind: "wins", n: 8 },
    { artFaction: "oscuri", artType: "king", accent: "#c4b5fd", accent2: "#1e1b4b" }),
  it("portrait", "re-agghiacciante", "Re agghiacciante", "Otto vittorie, in Normale o con amici, per il Re delle Bestie.", "❄️", "epica", { kind: "wins", n: 8 },
    { artFaction: "bestie", artType: "king", accent: "#bae6fd", accent2: "#082f49" }),
  it("portrait", "signore-sanguesogno", "Signore Eroico di Sanguesogno", "Sentiero Eroico: cinque vittorie in Eroica per il Signore del Trono.", "🩸", "eroica", { kind: "heroicWins", n: 5 },
    { artFaction: "trono", artType: "king", accent: "#fbbf24", accent2: "#450a0a" }),
  it("portrait", "regina-cristallo", "Regina del Cristallo", "La Regina oscura trasfigurata dalla luce del Cristallo.", "💎", "leggendaria", { kind: "level", n: 26 },
    { artFaction: "oscuri", artType: "queen", filter: "brightness(1.28) saturate(1.7) hue-rotate(-28deg) contrast(1.1)", accent: "#e9d5ff", accent2: "#4c1d95" }),

  /* ---- Stendardi personali ---- */
  it("banner", "varco", "Stendardo del Varco", "Il simbolo del portale sopra la tua fazione.", "🌀", "comune", { kind: "free" },
    { accent: "#8b5cf6", accent2: "#1e1b4b" }),
  it("banner", "luna", "Stendardo Lunare", "Falce d'argento su campo viola notte.", "☾", "rara", { kind: "level", n: 1 },
    { accent: "#e8ecff", accent2: "#2a3358" }),
  it("banner", "brace", "Stendardo di Brace", "Fiamma viva su nero carbone.", "🔥", "rara", { kind: "level", n: 6 },
    { accent: "#fb923c", accent2: "#431407" }),
  it("banner", "trono", "Stendardo del Trono", "Bronzo, sangue e sogni della corte Unseelie.", "🩸", "epica", { kind: "level", n: 12 },
    { accent: "#fbbf24", accent2: "#500724" }),
  it("banner", "norvaliss", "Stendardo di Norvaliss", "Ingranaggi d'ottone e circuiti ciano dell'Impero magitecnico.", "⚙️", "epica", { kind: "level", n: 12 },
    { accent: "#4fd8c8", accent2: "#06231f" }),
  it("banner", "cristallo", "Stendardo del Cristallo", "La scheggia arcana ricamata in oro e ametista.", "💎", "epica", { kind: "level", n: 22 },
    { accent: "#c4b5fd", accent2: "#312e81" }),
  it("banner", "eclissi", "Stendardo dell'Eclissi", "Sole nero e corona rossa: livello 30.", "🌑", "leggendaria", { kind: "level", n: 30 },
    { accent: "#fb7185", accent2: "#090514" }),

  /* ---- Aure delle pedine ---- */
  it("aura", "nessuna", "Nessuna aura", "Pedine pulite, senza bagliore aggiuntivo.", "○", "comune", { kind: "free" }),
  it("aura", "lunare", "Aura Lunare", "Un alone d'argento sotto ogni tua pedina.", "☾", "rara", { kind: "level", n: 4 },
    { accent: "#c8d4ff", accent2: "#2a3358" }),
  it("aura", "brace", "Aura di Brace", "Le basi ardono come carboni accesi.", "🔥", "rara", { kind: "level", n: 8 },
    { accent: "#fb923c", accent2: "#7c2d12" }),
  it("aura", "sogni", "Aura dei Sogni", "Polvere rosa e azzurra del Trono sotto le pedine.", "🌙", "epica", { kind: "level", n: 13 },
    { accent: "#ff8fab", accent2: "#500724" }),
  it("aura", "circuiti", "Aura di Circuiti", "Circuiti ciano si accendono sotto ogni tua pedina.", "🔌", "epica", { kind: "level", n: 14 },
    { accent: "#4fd8c8", accent2: "#06231f" }),
  it("aura", "cristallo", "Aura del Cristallo", "Anelli ametista pulsano sotto le tue pedine.", "💎", "epica", { kind: "level", n: 23 },
    { accent: "#a78bfa", accent2: "#2e1065" }),
  it("aura", "vuoto", "Aura del Vuoto", "Oro e nero cosmico per le pedine più temute.", "🕳️", "leggendaria", { kind: "level", n: 29 },
    { accent: "#fde68a", accent2: "#000000" }),

  /* ---- Retri delle carte ---- */
  it("cardback", "classico", "Retro del Varco", "Il retro classico delle carte di Fantàsia.", "🌀", "comune", { kind: "free" },
    { accent: "#8b5cf6", accent2: "#140d24" }),
  it("cardback", "luna", "Retro Lunare", "Falce e stelle su viola notte.", "☾", "rara", { kind: "level", n: 3 },
    { accent: "#e8ecff", accent2: "#252b52" }),
  it("cardback", "brace", "Retro di Brace", "Carboni e fiamme sul dorso delle carte.", "🔥", "rara", { kind: "level", n: 9 },
    { accent: "#fb923c", accent2: "#2a0e04" }),
  it("cardback", "trono", "Retro di Sanguesogno", "Bronzo antico e sangue rappreso.", "🩸", "epica", { kind: "level", n: 15 },
    { accent: "#fbbf24", accent2: "#3d081a" }),
  it("cardback", "norvaliss", "Retro Magitecnico", "Ingranaggi e circuiti ciano sul dorso delle carte.", "⚙️", "epica", { kind: "level", n: 15 },
    { accent: "#4fd8c8", accent2: "#04150f" }),
  it("cardback", "cristallo", "Retro del Cristallo", "Schegge ametista e anelli d'oro.", "💎", "epica", { kind: "level", n: 24 },
    { accent: "#c4b5fd", accent2: "#241741" }),
  it("cardback", "primordiale", "Retro Primordiale", "Il dorso definitivo, livello 30.", "♾️", "leggendaria", { kind: "level", n: 30 },
    { accent: "#fde68a", accent2: "#090514" }),

  /* ---- Effetti di vittoria ---- */
  it("victory", "classica", "Vittoria Classica", "Corona e Reliquia, come sempre.", "👑", "comune", { kind: "free" }),
  it("victory", "luna", "Trionfo Lunare", "La falce di luna incorona il vincitore.", "☾", "rara", { kind: "level", n: 7 },
    { accent: "#e8ecff", accent2: "#2a3358" }),
  it("victory", "brace", "Trionfo di Brace", "Fiamme e brace intorno alla schermata di vittoria.", "🔥", "rara", { kind: "level", n: 11 },
    { accent: "#fb923c", accent2: "#431407" }),
  it("victory", "sogni", "Trionfo dei Sogni", "Sangue, sogni e polvere di fata.", "🌙", "epica", { kind: "level", n: 17 },
    { accent: "#ff8fab", accent2: "#500724" }),
  it("victory", "norvaliss", "Trionfo Magitecnico", "Ingranaggi d'oro e circuiti ciano incoronano il vincitore.", "⚙️", "epica", { kind: "level", n: 17 },
    { accent: "#4fd8c8", accent2: "#06231f" }),
  it("victory", "cristallo", "Trionfo del Cristallo", "La scheggia arcana esplode in luce ametista.", "💎", "epica", { kind: "level", n: 26 },
    { accent: "#c4b5fd", accent2: "#312e81" }),
  it("victory", "apocalisse", "Apocalisse di Fantàsia", "Eclissi, oro e vuoto: la vittoria definitiva.", "🌑", "leggendaria", { kind: "level", n: 30 },
    { accent: "#fde68a", accent2: "#090514" }),

  /* ---- Musiche ambient ---- */
  it("music", "torre", "Tema Luna di Sangue", "Il tema del menù: arpa, campane e cuore di tamburo sotto la luna piena. In battaglia suona il tema della fazione di turno, in Collezione resta calma.", "🌹", "comune", { kind: "free" }),
  it("music", "luna", "Ambient Lunare", "Accordi più chiari e campane d'argento.", "☾", "rara", { kind: "level", n: 6 },
    { accent: "#e8ecff", accent2: "#252b52" }),
  it("music", "brace", "Ambient di Brace", "Toni bassi, tamburi lontani e fuoco vivo.", "🔥", "rara", { kind: "level", n: 12 },
    { accent: "#fb923c", accent2: "#431407" }),
  it("music", "corte", "Ambient della Corte", "Valzer onirico e campane stonate di Sanguesogno.", "🎭", "epica", { kind: "level", n: 18 },
    { accent: "#ff8fab", accent2: "#500724" }),
  it("music", "archivio", "Ambient dell'Archivio", "Ingranaggi lontani, circuiti che respirano e campane di metallo.", "⚙️", "epica", { kind: "level", n: 19 },
    { accent: "#4fd8c8", accent2: "#06231f" }),
  it("music", "cattedrale", "Ambient della Cattedrale", "Organo morbido, cori sintetizzati e vetrate sonore.", "⛪", "epica", { kind: "level", n: 25 },
    { accent: "#fde68a", accent2: "#3b2f2f" }),
  it("music", "vuoto", "Ambient del Vuoto", "Drone cosmico e arpa rarefatta oltre il varco.", "🕳️", "leggendaria", { kind: "level", n: 30 },
    { accent: "#c4b5fd", accent2: "#000000" }),
  /* ---- Sentiero Eroico: collezionabili esclusivi, solo vittorie Eroica ----
     Non entrano nel Pass Battaglia: Normale e partite con amici danno gli
     stessi premi tra loro, questi si conquistano solo in Eroica. */
  it("title", "sfida-eroica", "Sfida Eroica", "Sentiero Eroico: la prima vittoria in Eroica ti dà un nome.", "⚔️", "eroica", { kind: "heroicWins", n: 1 }),
  it("emote", "eroiche", "Voci Eroiche", "Frasi da eroe: solo chi ha battuto l'Eroica può lanciarle.", "⚔️", "eroica", { kind: "heroicWins", n: 1 },
    { phrases: ["⚔️ «In Eroica non si arretra!»", "👑 «Il computer ha tremato.»", "💎 «Questa vittoria è scolpita nel Cristallo.»", "🔥 «Ancora. Più forte.»"] }),
  it("banner", "eroico", "Stendardo Eroico", "Oro, cremisi e una spada: sventola solo per gli eroi.", "⚔️", "eroica", { kind: "heroicWins", n: 1 },
    { accent: "#ffd166", accent2: "#5f0f1d" }),
  it("dice", "eroici", "Dadi dell'Eroe", "Ossidiana e oro fuso: i dadi di chi ha vinto in Eroica.", "⚔️", "eroica", { kind: "heroicWins", n: 2 },
    { accent: "#ffd166", accent2: "#1a0b12" }),
  it("aura", "eroica", "Aura Eroica", "Un anello d'oro e cremisi pulsa sotto le tue pedine.", "⚔️", "eroica", { kind: "heroicWins", n: 2 },
    { accent: "#ffd166", accent2: "#5f0f1d" }),
  it("skinOscuri", "eroica", "Guardiani Eroici", "Armature nere bordate d'oro eroico e luce cremisi.", "⚔️", "eroica", { kind: "heroicWins", n: 3 },
    { filter: "brightness(1.08) saturate(1.85) hue-rotate(-34deg) contrast(1.24)", accent: "#ffd166", accent2: "#3d0a18" }),
  it("skinBestie", "eroica", "Bestie Eroiche", "Pelle di brace, corna d'oro e occhi da incubo eroico.", "⚔️", "eroica", { kind: "heroicWins", n: 3 },
    { filter: "brightness(1.16) saturate(2.2) hue-rotate(-18deg) contrast(1.26)", accent: "#ff9f1c", accent2: "#450a0a" }),
  it("skinTrono", "eroica", "Fate Eroiche", "Bronzo incandescente, sangue luminoso e occhi azzurri da leggenda.", "⚔️", "eroica", { kind: "heroicWins", n: 3 },
    { filter: "brightness(1.2) saturate(2.05) hue-rotate(-12deg) contrast(1.22)", accent: "#ffe08a", accent2: "#500724" }),
  it("skinNorvaliss", "eroica", "Norvaliss Eroica", "Acciaio, oro eroico e circuiti ciano in sovraccarico.", "⚔️", "eroica", { kind: "heroicWins", n: 3 },
    { filter: "brightness(1.18) saturate(2.1) hue-rotate(-6deg) contrast(1.24)", accent: "#4fd8c8", accent2: "#3d0a18" }),
  it("board", "arena-eroica", "Arena Eroica", "Marmo nero, oro e cremisi: il campo di chi sfida l'Eroica.", "🏟️", "eroica", { kind: "heroicWins", n: 5 },
    { accent: "#f6d365", accent2: "#2b0a14" }),
  it("effect", "eroico", "Esplosione Eroica", "Le pedine cadute esplodono in spade di luce dorata.", "💥", "eroica", { kind: "heroicWins", n: 5 },
    { accent: "#ffd166", accent2: "#5f0f1d" }),
  it("frame", "eroica", "Cornice Eroica", "Oro martellato e rubini: intorno solo ai veri eroi.", "⚔️", "eroica", { kind: "heroicWins", n: 7 },
    { accent: "#ffd166", accent2: "#5f0f1d" }),
  it("cardback", "eroico", "Retro Eroico", "Spada, corona e Cristallo sul dorso delle tue carte.", "⚔️", "eroica", { kind: "heroicWins", n: 7 },
    { accent: "#ffd166", accent2: "#2b0a14" }),
  it("victory", "eroica", "Trionfo Eroico", "Corona d'oro, spade incrociate e pioggia cremisi.", "🏆", "eroica", { kind: "heroicWins", n: 10 },
    { accent: "#ffd166", accent2: "#5f0f1d" }),
  it("music", "eroica", "Ambient Eroico", "Tamburi di guerra, coro epico e arpa tesa oltre il varco.", "⚔️", "eroica", { kind: "heroicWins", n: 10 },
    { accent: "#ffd166", accent2: "#2b0a14" }),
  it("portrait", "regina-eroica", "Regina Eroica Oscura", "Quindici vittorie Eroica: la Regina ti presta il volto.", "👑", "eroica", { kind: "heroicWins", n: 15 },
    { artFaction: "oscuri", artType: "queen", filter: "brightness(1.18) saturate(1.9) hue-rotate(-30deg) contrast(1.18)", accent: "#ffd166", accent2: "#2e1065" }),
  it("portrait", "signora-eroica", "Signora Eroica dei Mostri", "Quindici vittorie Eroica: le Bestie ti riconoscono.", "👑", "eroica", { kind: "heroicWins", n: 15 },
    { artFaction: "bestie", artType: "queen", filter: "brightness(1.2) saturate(2.1) hue-rotate(-16deg) contrast(1.2)", accent: "#ff9f1c", accent2: "#450a0a" }),
  it("portrait", "fata-eroica", "Fata Eroica degli Abissi", "Quindici vittorie Eroica: la corte Unseelie si inchina.", "👑", "eroica", { kind: "heroicWins", n: 15 },
    { artFaction: "trono", artType: "queen", filter: "brightness(1.22) saturate(2) hue-rotate(-10deg) contrast(1.18)", accent: "#ffe08a", accent2: "#500724" }),
  it("portrait", "regina-cremisi-eroica", "Regina Cremisi Eroica", "Quindici vittorie Eroica: l'Impero magitecnico ti riconosce.", "👑", "eroica", { kind: "heroicWins", n: 15 },
    { artFaction: "norvaliss", artType: "queen", filter: "brightness(1.2) saturate(2.05) hue-rotate(-8deg) contrast(1.2)", accent: "#4fd8c8", accent2: "#3d0a18" }),
  it("relic", "eroe-eterno", "Cristallo dell'Eroe Eterno", "Venti vittorie Eroica: il Cristallo brucia d'oro e cremisi.", "⚔️", "eroica", { kind: "heroicWins", n: 20 },
    { filter: "hue-rotate(126deg) saturate(2.35) brightness(1.28) contrast(1.2)", accent: "#ffd166", accent2: "#5f0f1d" }),
  it("title", "eroe-fantasia", "Eroe di Fantàsia", "Venti vittorie in Eroica: Fantàsia ti chiama eroe.", "🏆", "eroica", { kind: "heroicWins", n: 20 }),
  it("board", "trono-eroe", "Trono dell'Eroe", "Oro massiccio e velluto cremisi sopra il varco.", "👑", "eroica", { kind: "heroicWins", n: 25 },
    { accent: "#ffe8a3", accent2: "#3d0a18" }),
  it("dice", "destino-eroico", "Dadi del Destino Eroico", "Rubino, oro e vuoto: sembrano sapere già chi vincerà.", "🎲", "eroica", { kind: "heroicWins", n: 25 },
    { accent: "#fff3c4", accent2: "#450a0a" }),
  it("title", "leggenda-eroica", "Leggenda Eroica", "Trenta vittorie in Eroica: oltre l'eroe, la leggenda.", "♾️", "eroica", { kind: "heroicWins", n: 30 }),
  it("relic", "cuore-eroico", "Cuore Eroico di Fantàsia", "Trenta vittorie Eroica: il cuore del mondo batte per te.", "💎", "eroica", { kind: "heroicWins", n: 30 },
    { filter: "hue-rotate(-118deg) saturate(2.5) brightness(1.45) contrast(1.16)", accent: "#fff3c4", accent2: "#7f1d1d" }),
  it("victory", "apoteosi-eroica", "Apoteosi Eroica", "Il varco si apre in oro: la vittoria definitiva dell'eroe.", "♾️", "eroica", { kind: "heroicWins", n: 30 },
    { accent: "#fff3c4", accent2: "#450a0a" }),
];

export type Equipped = Record<CosmeticCategory, string>;

export const DEFAULT_EQUIPPED: Equipped = {
  skinOscuri: "classica", skinBestie: "classica", skinTrono: "classica", skinNorvaliss: "classica", board: "torre",
  dice: "gotici", effect: "classico", relic: "fantasia",
  title: "novizio", frame: "argento", emote: "classiche",
  portrait: "regina-oscura", banner: "varco", aura: "nessuna",
  cardback: "classico", victory: "classica", music: "torre",
};

export function itemOf(category: CosmeticCategory, id: string): CosmeticItem | null {
  return CATALOG.find((i) => i.category === category && i.id === id) ?? null;
}

export function reqLabel(req: Requirement): string {
  switch (req.kind) {
    case "free": return "Disponibile da subito";
    case "level": return `Pass Battaglia livello ${req.n}`;
    case "wins": return `${req.n} vittorie`;
    case "games": return `${req.n} partite giocate`;
    case "captures": return `${req.n} pedine nemiche abbattute`;
    case "heroicWins": return req.n === 1
      ? "Sentiero Eroico · 1 vittoria in Eroica"
      : `Sentiero Eroico · ${req.n} vittorie in Eroica`;
  }
}

/** Progresso verso il requisito: [attuale, obiettivo] (free = [1,1]).
 *  Per il Creatore ogni requisito risulta già completato. */
export function reqProgress(req: Requirement, s: ProfileStats): [number, number] {
  let progress: [number, number];
  switch (req.kind) {
    case "free": progress = [1, 1]; break;
    case "level": progress = [Math.min(levelOf(s.xp), req.n), req.n]; break;
    case "wins": progress = [Math.min(s.wins, req.n), req.n]; break;
    case "games": progress = [Math.min(s.games, req.n), req.n]; break;
    case "captures": progress = [Math.min(s.captures, req.n), req.n]; break;
    case "heroicWins": progress = [Math.min(s.heroicWins, req.n), req.n]; break;
  }
  return s.creator ? [progress[1], progress[1]] : progress;
}

export function isUnlocked(item: CosmeticItem, s: ProfileStats): boolean {
  /* Il Creatore ha già tutto: anche oggetti di fazioni o stagioni
     future, appena entrano nel catalogo, senza livellare il Pass. */
  if (s.creator) return true;
  const [cur, goal] = reqProgress(item.req, s);
  return cur >= goal;
}

export function sanitizeEquipped(raw: unknown, s: ProfileStats): Equipped {
  const out: Equipped = { ...DEFAULT_EQUIPPED };
  if (raw && typeof raw === "object") {
    const r = raw as Record<string, unknown>;
    (Object.keys(DEFAULT_EQUIPPED) as CosmeticCategory[]).forEach((cat) => {
      const id = r[cat];
      if (typeof id === "string") {
        const item = itemOf(cat, id);
        if (item && isUnlocked(item, s)) out[cat] = id;
      }
    });
  }
  return out;
}

export const ALL_PHRASES: string[] = CATALOG
  .filter((i) => i.category === "emote")
  .flatMap((i) => i.phrases ?? []);

/* ---- Imprese: traguardi permanenti del profilo ---- */
export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string;
  req: Requirement;
  reward: string;
}

const ach = (
  id: string, name: string, desc: string, icon: string,
  req: Requirement, reward: string,
): Achievement => ({ id, name, desc, icon, req, reward });

export const ACHIEVEMENTS: Achievement[] = [
  ach("prima-guerra", "Prima guerra", "Completa la tua prima partita.", "⚔️", { kind: "games", n: 1 }, "Inizia la scalata del Pass Battaglia"),
  ach("prima-vittoria", "Primo Re caduto", "Vinci la tua prima partita.", "👑", { kind: "wins", n: 1 }, "Carte extra a ogni vittoria"),
  ach("stratega", "Stratega del Varco", "Gioca 10 partite.", "♟️", { kind: "games", n: 10 }, "Titolo Stratega del Varco"),
  ach("veterano", "Veterano di Fantàsia", "Gioca 25 partite.", "🛡️", { kind: "games", n: 25 }, "Cristallo di Sangue"),
  ach("instancabile", "Instancabile", "Gioca 50 partite.", "🌌", { kind: "games", n: 50 }, "Cristallo Aurora"),
  ach("guardiano", "Guardiano del Cristallo", "Vinci 5 partite.", "💎", { kind: "wins", n: 5 }, "Titolo Guardiano del Cristallo"),
  ach("signore-caos", "Signore del Caos", "Vinci 10 partite.", "😈", { kind: "wins", n: 10 }, "Titolo Signore del Caos"),
  ach("erede", "Erede di Sanguesogno", "Vinci 15 partite.", "⚜️", { kind: "wins", n: 15 }, "Titolo Erede di Sanguesogno e Cristallo Spettrale"),
  ach("apocalisse", "Voce dell'Apocalisse", "Vinci 30 partite.", "🌋", { kind: "wins", n: 30 }, "Pacchetto Voci dell'Apocalisse"),
  ach("leggenda-viva", "Leggenda viva", "Vinci 40 partite.", "♾️", { kind: "wins", n: 40 }, "Cristallo Eterno"),
  ach("duellante", "Duellante di Fantàsia", "Gioca 15 partite, in Normale o con amici.", "⚔️", { kind: "games", n: 15 }, "Titolo Duellante di Fantàsia"),
  ach("campione-online", "Campione di Fantàsia", "Vinci 5 partite, in Normale o con amici.", "🏆", { kind: "wins", n: 5 }, "Cornice di brace"),
  ach("re-online", "Sovrano delle sfide", "Vinci 20 partite, in Normale o con amici.", "♦️", { kind: "wins", n: 20 }, "Cornice di Rubino"),
  ach("mietitore", "Mietitore", "Abbatti 75 pedine nemiche.", "⚔️", { kind: "captures", n: 75 }, "Titolo Mietitore"),
  ach("cacciatore-re", "Cacciatore di Re", "Abbatti 150 pedine nemiche.", "🎯", { kind: "captures", n: 150 }, "Titolo Cacciatore di Re"),
  ach("prima-eroica", "Prima vittoria Eroica", "Batti il computer in Eroica per la prima volta.", "⚔️", { kind: "heroicWins", n: 1 }, "Titolo Sfida Eroica, Voci Eroiche e Stendardo Eroico"),
  ach("sovrano-sogni", "Sovrano dei Sogni", "Batti il computer in Eroica 3 volte.", "🩸", { kind: "heroicWins", n: 3 }, "Titolo Sovrano dei Sogni e skin Eroiche delle quattro fazioni"),
  ach("incubo-computer", "Incubo Eroico del computer", "Batti il computer in Eroica 7 volte.", "⚔️", { kind: "heroicWins", n: 7 }, "Titolo Incubo Eroico, Cornice Eroica e Retro Eroico"),
  ach("temprato-inferno", "Temprato nell'inferno eroico", "Batti il computer in Eroica 10 volte.", "😈", { kind: "heroicWins", n: 10 }, "Cristallo Eroico Infernale, Trionfo Eroico e Ambient Eroico"),
  ach("eroe-fantasia", "Eroe di Fantàsia", "Batti il computer in Eroica 20 volte.", "🏆", { kind: "heroicWins", n: 20 }, "Cristallo dell'Eroe Eterno e titolo Eroe di Fantàsia"),
  ach("leggenda-eroica", "Leggenda Eroica", "Batti il computer in Eroica 30 volte.", "♾️", { kind: "heroicWins", n: 30 }, "Cuore Eroico di Fantàsia, Apoteosi Eroica e titolo Leggenda Eroica"),
  ach("pass-completo", "Pass completato", "Raggiungi il livello 20 del Pass Battaglia.", "🎖️", { kind: "level", n: 20 }, "Regno in Fiamme, Cristallo del Vuoto e Leggenda di Fantàsia"),
  ach("dio-fantasia", "Dio di Fantàsia", "Raggiungi il livello 30 del Pass Battaglia.", "♾️", { kind: "level", n: 30 }, "Regno Primordiale, Cristallo Primordiale e titolo Dio di Fantàsia"),
];

export function achievementDone(a: Achievement, s: ProfileStats): boolean {
  if (s.creator) return true;
  const [cur, goal] = reqProgress(a.req, s);
  return cur >= goal;
}

/* ---- Carte collezionabili: 24 base + 16 speciali + 8 Eroiche ---- */
export interface CardDef {
  key: string; // "oscuri-queen" oppure "oscuri-queen-luna"
  faction: "oscuri" | "bestie" | "trono" | "norvaliss";
  type: "pawn" | "rook" | "knight" | "bishop" | "queen" | "king";
  rarity: "comune" | "rara" | "epica" | "leggendaria" | "reliquia" | "eroica";
  weight: number;
  edition?: "luna" | "cristallo" | "eroica";
  editionLabel?: string;
}

const CARD_RARITY: Record<CardDef["type"], { rarity: CardDef["rarity"]; weight: number }> = {
  pawn: { rarity: "comune", weight: 30 },
  rook: { rarity: "rara", weight: 14 },
  knight: { rarity: "rara", weight: 14 },
  bishop: { rarity: "rara", weight: 14 },
  queen: { rarity: "epica", weight: 7 },
  king: { rarity: "leggendaria", weight: 3 },
};

const BASE_CARDS: CardDef[] = (["oscuri", "bestie", "trono", "norvaliss"] as const).flatMap((faction) =>
  (["pawn", "rook", "knight", "bishop", "queen", "king"] as const).map((type) => ({
    key: `${faction}-${type}`,
    faction,
    type,
    rarity: CARD_RARITY[type].rarity,
    weight: CARD_RARITY[type].weight,
  })),
);

/* Regine e Re in due edizioni da caccia: Luna di Sangue (leggendaria)
   e Cristallo Primordiale (reliquia, la più rara da pescare). */
const SPECIAL_CARDS: CardDef[] = (["oscuri", "bestie", "trono", "norvaliss"] as const).flatMap((faction) =>
  (["queen", "king"] as const).flatMap((type) => [
    {
      key: `${faction}-${type}-luna`, faction, type,
      rarity: "leggendaria" as const, weight: type === "queen" ? 1.6 : 1.1,
      edition: "luna" as const, editionLabel: "Luna di Sangue",
    },
    {
      key: `${faction}-${type}-cristallo`, faction, type,
      rarity: "reliquia" as const, weight: type === "queen" ? 0.8 : 0.55,
      edition: "cristallo" as const, editionLabel: "Cristallo Primordiale",
    },
  ]),
);

/* Edizione Eroica di Re e Regine: si pesca solo vincendo in Eroica,
   mai in Normale o giocando con amici. */
const HEROIC_CARDS: CardDef[] = (["oscuri", "bestie", "trono", "norvaliss"] as const).flatMap((faction) =>
  (["queen", "king"] as const).map((type) => ({
    key: `${faction}-${type}-eroica`, faction, type,
    rarity: "eroica" as const, weight: type === "queen" ? 1.4 : 1,
    edition: "eroica" as const, editionLabel: "Eroica",
  })),
);

export const CARDS: CardDef[] = [...BASE_CARDS, ...SPECIAL_CARDS, ...HEROIC_CARDS];
export const STANDARD_CARDS: CardDef[] = [...BASE_CARDS, ...SPECIAL_CARDS];
export const HEROIC_CARD_DEFS: CardDef[] = HEROIC_CARDS;

export function cardOf(key: string): CardDef | null {
  return CARDS.find((c) => c.key === key) ?? null;
}

export interface OwnedCards { [key: string]: { n: number; foil: number } }

/**
 * Carte del Creatore: tutte quelle del catalogo, normali e foil,
 * comprese quelle di fazioni future appena vengono aggiunte a
 * CARDS. Le copie vinte giocando restano sommate sopra.
 */
export function allCardsOwned(owned: OwnedCards): OwnedCards {
  const out: OwnedCards = { ...owned };
  for (const card of CARDS) {
    const cur = out[card.key] ?? { n: 0, foil: 0 };
    out[card.key] = { n: Math.max(1, cur.n), foil: Math.max(1, cur.foil) };
  }
  return out;
}

export function drawCard(
  foilChance: number, pool: CardDef[] = STANDARD_CARDS,
): { key: string; foil: boolean } {
  const total = pool.reduce((a, c) => a + c.weight, 0);
  let roll = Math.random() * total;
  let picked: CardDef = pool[0] as CardDef;
  for (const c of pool) {
    roll -= c.weight;
    if (roll <= 0) { picked = c; break; }
  }
  return { key: picked.key, foil: Math.random() < foilChance };
}
