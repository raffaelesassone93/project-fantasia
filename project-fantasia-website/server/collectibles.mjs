// server/collectibles.ts
var SEASON_NAME = "Stagione I · Luna di Sangue";
var PASS_MAX_LEVEL = 30;
var XP_PER_LEVEL = 100;
function levelOf(xp) {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
}
function effectiveLevel(s) {
  const earned = levelOf(s.xp);
  return s.creator ? Math.max(earned, PASS_MAX_LEVEL) : earned;
}
var HEROIC_MILESTONES = [1, 2, 3, 5, 7, 10, 15, 20, 25, 30];
var HEROIC_MAX_WINS = 30;
function heroicRank(heroicWins, creator = false) {
  if (creator)
    return HEROIC_MILESTONES.length;
  return HEROIC_MILESTONES.filter((n) => heroicWins >= n).length;
}
function nextHeroicMilestone(heroicWins) {
  return HEROIC_MILESTONES.find((n) => heroicWins < n) ?? null;
}
function isHeroicItem(item) {
  return item.req.kind === "heroicWins";
}
var CATEGORY_LABEL = {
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
  music: "Musiche ambient"
};
var it = (category, id, name, desc, icon, rarity, req, extra) => ({ id, category, name, desc, icon, rarity, req, ...extra });
var CATALOG = [
  it("skinOscuri", "classica", "Oscuri classici", "Gli artwork originali dei guardiani del Cristallo.", "\uD83C\uDF11", "comune", { kind: "free" }),
  it("skinOscuri", "luna-piena", "Luna Piena", "Argento lunare e bagliore freddo su ogni pedina oscura.", "\uD83C\uDF15", "rara", { kind: "level", n: 3 }, { filter: "brightness(1.28) saturate(.55) hue-rotate(-18deg) contrast(1.05)" }),
  it("skinOscuri", "spettro", "Spettro", "Pedine spettrali, pallide come anime del varco.", "\uD83D\uDC7B", "epica", { kind: "level", n: 8 }, { filter: "brightness(1.45) saturate(.18) hue-rotate(28deg) contrast(.92)" }),
  it("skinOscuri", "cattedrale", "Cattedrale", "Vetrate gotiche e oro antico: gli Oscuri come santi di pietra.", "⛪", "leggendaria", { kind: "level", n: 14 }, { filter: "saturate(1.55) hue-rotate(24deg) brightness(1.12) contrast(1.12)" }),
  it("skinBestie", "classica", "Bestie classiche", "Gli artwork originali degli invasori dal varco.", "\uD83D\uDD25", "comune", { kind: "free" }),
  it("skinBestie", "brace", "Brace", "Brace viva sotto la pelle: le Bestie ardono di più.", "♨️", "rara", { kind: "level", n: 4 }, { filter: "saturate(1.7) brightness(1.16) hue-rotate(-12deg) contrast(1.08)" }),
  it("skinBestie", "sangue", "Sangue", "Rosso cupo da Luna di Sangue, per la stagione in corso.", "\uD83E\uDE78", "epica", { kind: "level", n: 9 }, { filter: "hue-rotate(-38deg) saturate(1.9) brightness(.94) contrast(1.14)" }),
  it("skinBestie", "abisso", "Abisso", "Nero profondo e viola del vuoto: le Bestie dell'abisso.", "\uD83D\uDD73️", "leggendaria", { kind: "level", n: 15 }, { filter: "brightness(.72) saturate(1.25) hue-rotate(52deg) contrast(1.22)" }),
  it("skinTrono", "classica", "Trono classico", "Gli artwork originali delle fate malvagie Unseelie: bronzo, oro e occhi azzurri.", "\uD83E\uDE78", "comune", { kind: "free" }),
  it("skinTrono", "sogno", "Sogno pallido", "Bagliore onirico e capelli di luna sulle pedine del Trono.", "\uD83C\uDF19", "rara", { kind: "level", n: 5 }, { filter: "brightness(1.24) saturate(.72) hue-rotate(18deg) contrast(1.04)" }),
  it("skinTrono", "sanguesogno", "Sanguesogno", "Rosso cupo e oro antico, come il marchio del Grido antico.", "\uD83E\uDE78", "epica", { kind: "level", n: 10 }, { filter: "hue-rotate(-24deg) saturate(1.75) brightness(.98) contrast(1.14)" }),
  it("skinTrono", "abisso-fata", "Abisso della Fata", "Viola abissale e luce psichica della Fata degli abissi.", "\uD83C\uDF00", "leggendaria", { kind: "level", n: 16 }, { filter: "brightness(.86) saturate(1.45) hue-rotate(46deg) contrast(1.2)" }),
  it("skinNorvaliss", "classica", "Norvaliss classica", "Gli artwork originali dell'Impero magitecnico: acciaio, ottone e circuiti ciano.", "⚙️", "comune", { kind: "free" }),
  it("skinNorvaliss", "circuiti", "Circuiti Vivi", "I circuiti ciano pulsano più forte sulle armature magitecniche.", "\uD83D\uDD0C", "rara", { kind: "level", n: 6 }, { filter: "brightness(1.16) saturate(1.5) hue-rotate(14deg) contrast(1.08)" }),
  it("skinNorvaliss", "cremisi", "Cremisi Imperiale", "Rosso cremisi e oro antico, i colori della Regina Cremisi.", "♦️", "epica", { kind: "level", n: 11 }, { filter: "hue-rotate(-52deg) saturate(1.8) brightness(1.02) contrast(1.14)" }),
  it("skinNorvaliss", "archivio", "Archivio Centrale", "Luce fredda da sala macchine: Norvaliss come la vede l'Archivio.", "\uD83D\uDDC4️", "leggendaria", { kind: "level", n: 17 }, { filter: "brightness(1.22) saturate(.62) hue-rotate(28deg) contrast(1.16)" }),
  it("board", "torre", "Luna di Sangue", "Castello gotico sotto la luna piena: marmo nero e oro lucido, rose rosse, torce e nebbia. L'ambiente cambia con la fazione di turno.", "\uD83C\uDF39", "comune", { kind: "free" }),
  it("board", "cattedrale", "Cattedrale Gotica", "Caselle di marmo e vetrata, rosone più luminoso.", "\uD83E\uDE9F", "rara", { kind: "level", n: 5 }),
  it("board", "foresta", "Foresta del Caos", "Verde putrido e radici: il varco ha invaso la foresta.", "\uD83C\uDF32", "epica", { kind: "level", n: 10 }),
  it("board", "sanguesogno", "Corte di Sanguesogno", "La corte delle fate Unseelie: bronzo antico, sangue e sogni.", "\uD83E\uDE78", "epica", { kind: "level", n: 13 }),
  it("board", "nuvole", "Fortezza tra le Nuvole", "Pietra chiara e cielo d'alba sopra le nuvole.", "☁️", "epica", { kind: "level", n: 16 }),
  it("board", "fiamme", "Regno in Fiamme", "Il campo brucia: caselle di brace e cenere.", "\uD83C\uDF0B", "leggendaria", { kind: "level", n: 20 }),
  it("dice", "gotici", "Dadi gotici", "Avorio e oro, i dadi del destino classici.", "\uD83C\uDFB2", "comune", { kind: "free" }),
  it("dice", "luna", "Dadi della Luna", "Argento lunare con numeri viola.", "\uD83C\uDF19", "rara", { kind: "level", n: 2 }),
  it("dice", "brace", "Dadi di Brace", "Neri come carbone, numeri di brace viva.", "\uD83D\uDD25", "rara", { kind: "level", n: 6 }),
  it("dice", "cristallo", "Dadi di Cristallo", "Viola traslucido, come schegge del Cristallo.", "\uD83D\uDC8E", "epica", { kind: "level", n: 12 }),
  it("dice", "sanguesogno", "Dadi di Sanguesogno", "Bronzo antico e sangue rappreso, numeri d'oro e occhi azzurri.", "\uD83E\uDE78", "epica", { kind: "level", n: 14 }),
  it("dice", "vuoto", "Dadi del Vuoto", "Nero assoluto e oro: il vuoto tira i dadi.", "\uD83C\uDF00", "leggendaria", { kind: "level", n: 18 }),
  it("effect", "classico", "Effetti classici", "Scintille d'oro quando una pedina cade.", "✦", "comune", { kind: "free" }),
  it("effect", "scintille", "Scintille lunari", "Cadute e atterraggi in polvere di luna.", "☾", "rara", { kind: "level", n: 4 }),
  it("effect", "brace", "Brace ardente", "Ogni caduta è un'esplosione di brace.", "\uD83D\uDD25", "rara", { kind: "level", n: 7 }),
  it("effect", "anime", "Anime liberate", "Le pedine cadute salgono come anime.", "\uD83D\uDC7B", "epica", { kind: "level", n: 11 }),
  it("effect", "sogni", "Sogni infranti", "Le pedine cadute si dissolvono in sogni del Trono.", "\uD83C\uDF19", "epica", { kind: "level", n: 15 }),
  it("effect", "portale", "Portale del Caos", "Il varco si apre a ogni caduta.", "\uD83C\uDF00", "leggendaria", { kind: "level", n: 17 }),
  it("relic", "fantasia", "Cristallo di Fantàsia", "La scheggia arcana degli Antichi, cuore del mondo.", "\uD83D\uDC8E", "reliquia", { kind: "free" }),
  it("relic", "sangue", "Cristallo di Sangue", "Rosso come la luna della stagione: si guadagna con la costanza.", "\uD83E\uDE78", "reliquia", { kind: "games", n: 25 }, { filter: "hue-rotate(118deg) saturate(1.9) brightness(1.02) contrast(1.1)" }),
  it("relic", "spettrale", "Cristallo Spettrale", "Pallido e freddo, custodito da chi vince spesso.", "\uD83D\uDC7B", "reliquia", { kind: "wins", n: 15 }, { filter: "brightness(1.5) saturate(.22) hue-rotate(40deg) contrast(.94)" }),
  it("relic", "vuoto", "Cristallo del Vuoto", "Nero e oro, premio di chi completa il Pass Battaglia.", "\uD83D\uDD73️", "reliquia", { kind: "level", n: 20 }, { filter: "brightness(.62) saturate(1.5) hue-rotate(58deg) contrast(1.3)" }),
  it("relic", "eterno", "Cristallo Eterno", "La reliquia suprema: solo per le leggende di Fantàsia.", "♾️", "reliquia", { kind: "wins", n: 40 }, { filter: "hue-rotate(-72deg) saturate(2) brightness(1.3) contrast(1.08)" }),
  it("title", "novizio", "Novizio del Varco", "Il primo titolo di chi entra a Fantàsia.", "\uD83C\uDF31", "comune", { kind: "free" }),
  it("title", "guardiano", "Guardiano del Cristallo", "Per chi ha difeso il Cristallo vincendo.", "\uD83D\uDEE1️", "rara", { kind: "wins", n: 5 }),
  it("title", "signore-caos", "Signore del Caos", "Dieci vittorie: il caos ti riconosce.", "\uD83D\uDE08", "epica", { kind: "wins", n: 10 }),
  it("title", "mietitore", "Mietitore", "Settantacinque pedine nemiche abbattute.", "⚔️", "epica", { kind: "captures", n: 75 }),
  it("title", "sovrano-sogni", "Sovrano dei Sogni", "Sentiero Eroico: tre vittorie in Eroica e il Trono ti riconosce.", "\uD83E\uDE78", "eroica", { kind: "heroicWins", n: 3 }),
  it("title", "erede-sanguesogno", "Erede di Sanguesogno", "Quindici vittorie: la corte Unseelie ti riconosce come erede del Trono.", "⚜️", "epica", { kind: "wins", n: 15 }),
  it("title", "leggenda", "Leggenda di Fantàsia", "Pass Battaglia completato: il tuo nome è leggenda.", "\uD83D\uDC51", "leggendaria", { kind: "level", n: 20 }),
  it("frame", "argento", "Cornice d'argento", "Argento semplice intorno al tuo ritratto.", "\uD83E\uDE76", "comune", { kind: "free" }),
  it("frame", "oro", "Cornice d'oro gotico", "Oro antico e punte gotiche.", "\uD83C\uDFF5️", "rara", { kind: "level", n: 6 }),
  it("frame", "brace", "Cornice di brace", "Cinque vittorie, in Normale o con amici: la brace ti incornicia.", "\uD83D\uDD25", "epica", { kind: "wins", n: 5 }),
  it("frame", "luna", "Cornice lunare", "Argento lunare con falce e stelle.", "\uD83C\uDF19", "epica", { kind: "level", n: 13 }),
  it("frame", "trono", "Cornice del Trono", "Bronzo antico e sangue, come l'armatura delle fate Unseelie.", "\uD83E\uDE78", "epica", { kind: "level", n: 17 }),
  it("frame", "cristallo", "Cornice di Cristallo", "Schegge viola intorno al ritratto.", "\uD83D\uDC8E", "leggendaria", { kind: "level", n: 19 }),
  it("frame", "norvaliss", "Cornice Magitecnica", "Acciaio, ottone e circuiti ciano intorno al ritratto.", "⚙️", "epica", { kind: "level", n: 18 }, { accent: "#4fd8c8", accent2: "#06231f" }),
  it("emote", "classiche", "Frasi classiche", "Le frasi di base da lanciare in partita.", "\uD83D\uDCAC", "comune", { kind: "free" }, { phrases: ["\uD83D\uDC4F Bella mossa!", "\uD83D\uDE08 Il Cristallo sarà mio!", "\uD83C\uDF11 La luna ci guarda…", "\uD83D\uDD25 Brucia!"] }),
  it("emote", "regine", "Voci delle Regine", "Le frasi della Regina oscura, della Signora dei mostri e della Fata degli abissi.", "\uD83D\uDC51", "epica", { kind: "level", n: 9 }, { phrases: ["\uD83C\uDF11 «Lo custodisco da millenni…»", "\uD83D\uDD25 «Le Bestie sono arrivate!»", "☾ «Non lascerò che ce lo strappino!»", "\uD83D\uDE08 «Vengano pure!»", "\uD83C\uDF00 «Dormi… la trama è già tessuta.»"] }),
  it("emote", "trono", "Voci del Trono", "Le frasi delle fate malvagie Unseelie.", "\uD83E\uDE78", "epica", { kind: "level", n: 12 }, { phrases: ["\uD83E\uDE78 «Il Trono di Sangue e Sogni non perdona.»", "\uD83C\uDF19 «Dormi… e non svegliarti.»", "\uD83C\uDFAD «Inganno finale!»", "\uD83D\uDD25 «Ronan, incendia la L!»"] }),
  it("emote", "norvaliss", "Voci di Norvaliss", "Le frasi dell'Impero magitecnico e del suo Archivio Centrale.", "⚙️", "epica", { kind: "level", n: 12 }, { phrases: ["⚙️ «Non serve distruggere ciò che si può riscrivere.»", "\uD83D\uDDC4️ «La realtà è una riga di codice. E noi siamo il linguaggio.»", "\uD83D\uDD0B «L'Archivio ha calcolato tutto.»", "♦️ «Ora.»"] }),
  it("emote", "leggendarie", "Frasi leggendarie", "Per chiudere le partite con stile.", "\uD83C\uDFC6", "leggendaria", { kind: "level", n: 18 }, { phrases: ["♾️ «Fantàsia è mia.»", "\uD83D\uDC8E «Il Cristallo ha scelto.»", "⚔️ «Per tutto ciò che ci hanno tolto… finiscilo!»", "\uD83D\uDC51 «Inginocchiati.»"] }),
  it("skinOscuri", "aurora", "Aurora del Varco", "Verde aurora e argento freddo sulle armature degli Oscuri.", "\uD83C\uDF0C", "epica", { kind: "level", n: 21 }, { filter: "brightness(1.18) saturate(1.35) hue-rotate(72deg) contrast(1.08)", accent: "#5eead4", accent2: "#134e4a" }),
  it("skinOscuri", "eclissi", "Eclissi Totale", "Nero, viola e un bordo di luce rossa: gli Oscuri durante l'eclissi.", "\uD83C\uDF11", "leggendaria", { kind: "level", n: 27 }, { filter: "brightness(.78) saturate(1.65) hue-rotate(-42deg) contrast(1.28)", accent: "#fb7185", accent2: "#2e1065" }),
  it("skinBestie", "cenere", "Cenere Viva", "Grigio cenere con venature incandescenti sotto la pelle.", "\uD83C\uDF0B", "epica", { kind: "level", n: 22 }, { filter: "brightness(.92) saturate(.72) hue-rotate(-18deg) contrast(1.24)", accent: "#fdba74", accent2: "#292524" }),
  it("skinBestie", "inferno", "Inferno Primordiale", "Le Bestie come apparvero la prima notte del varco.", "\uD83D\uDE08", "leggendaria", { kind: "level", n: 28 }, { filter: "brightness(1.08) saturate(2.15) hue-rotate(-28deg) contrast(1.22)", accent: "#f97316", accent2: "#450a0a" }),
  it("skinTrono", "maschera", "Maschera di Corte", "Porcellana, bronzo e occhi azzurri da ballo Unseelie.", "\uD83C\uDFAD", "epica", { kind: "level", n: 23 }, { filter: "brightness(1.3) saturate(.58) hue-rotate(12deg) contrast(1.1)", accent: "#fde68a", accent2: "#581c87" }),
  it("skinTrono", "corte-eterna", "Corte Eterna", "Oro antico e sangue luminoso per la corte che non dorme mai.", "⚜️", "leggendaria", { kind: "level", n: 29 }, { filter: "brightness(1.14) saturate(1.9) hue-rotate(-16deg) contrast(1.18)", accent: "#fbbf24", accent2: "#500724" }),
  it("skinNorvaliss", "forgia", "Forgia Imperiale", "Acciaio incandescente e circuiti in sovraccarico.", "\uD83C\uDFED", "epica", { kind: "level", n: 24 }, { filter: "brightness(1.1) saturate(1.85) hue-rotate(-30deg) contrast(1.2)", accent: "#fb923c", accent2: "#06231f" }),
  it("skinNorvaliss", "ingranaggio-divino", "Ingranaggio Divino", "Oro, cremisi e luce ciano: la macchina perfetta di Norvaliss.", "⚙️", "leggendaria", { kind: "level", n: 30 }, { filter: "brightness(1.2) saturate(1.9) hue-rotate(-8deg) contrast(1.22)", accent: "#4fd8c8", accent2: "#3d0a18" }),
  it("board", "biblioteca", "Biblioteca degli Antichi", "Pergamena, inchiostro viola e legno scuro tra gli scaffali del Cristallo.", "\uD83D\uDCDA", "epica", { kind: "level", n: 21 }, { accent: "#e7d8b7", accent2: "#3b2f2f" }),
  it("board", "palude", "Palude dei Sogni", "Acqua verde, nebbia e lucciole dove i sogni marciscono.", "\uD83E\uDEB7", "epica", { kind: "level", n: 24 }, { accent: "#bbf7d0", accent2: "#14532d" }),
  it("board", "primordiale", "Regno del Cristallo Primordiale", "Ametista, oro e luce galattica: il campo definitivo del Pass.", "\uD83D\uDC8E", "leggendaria", { kind: "level", n: 30 }, { accent: "#ddd6fe", accent2: "#2e1065" }),
  it("dice", "osso", "Dadi d'Osso", "Osso antico inciso a mano, numeri neri come inchiostro.", "\uD83E\uDDB4", "rara", { kind: "level", n: 21 }, { accent: "#fef3c7", accent2: "#44403c" }),
  it("dice", "runici", "Dadi Runici", "Pietra nera e rune azzurre che brillano a ogni tiro.", "ᚱ", "epica", { kind: "level", n: 25 }, { accent: "#7dd3fc", accent2: "#0c1a2e" }),
  it("dice", "eterni", "Dadi Eterni", "Oro e vuoto cosmico: sembrano tirare da soli.", "♾️", "leggendaria", { kind: "level", n: 29 }, { accent: "#fde68a", accent2: "#090514" }),
  it("effect", "foglie", "Foglie del Varco", "Foglie luminose si sollevano quando una pedina cade.", "\uD83C\uDF43", "rara", { kind: "level", n: 21 }, { accent: "#86efac", accent2: "#14532d" }),
  it("effect", "fulmini", "Fulmini Arcani", "Scariche azzurre segnano cadute e atterraggi.", "⚡", "epica", { kind: "level", n: 24 }, { accent: "#7dd3fc", accent2: "#172554" }),
  it("effect", "eclissi", "Eclissi Finale", "Un sole nero ingoia le pedine cadute.", "\uD83C\uDF11", "leggendaria", { kind: "level", n: 28 }, { accent: "#fb7185", accent2: "#1e1b4b" }),
  it("relic", "aurora", "Cristallo Aurora", "Verde e turchese, per chi resta in guerra a lungo.", "\uD83C\uDF0C", "reliquia", { kind: "games", n: 50 }, { filter: "hue-rotate(86deg) saturate(1.8) brightness(1.18) contrast(1.08)", accent: "#5eead4", accent2: "#042f2e" }),
  it("relic", "inferno", "Cristallo Eroico Infernale", "Sentiero Eroico: dieci vittorie in Eroica lo hanno temprato nel fuoco.", "\uD83D\uDE08", "eroica", { kind: "heroicWins", n: 10 }, { filter: "hue-rotate(132deg) saturate(2.2) brightness(1.05) contrast(1.18)", accent: "#fb923c", accent2: "#450a0a" }),
  it("relic", "primordiale", "Cristallo Primordiale", "Il cuore prima dei mondi: ricompensa del livello 30.", "♾️", "reliquia", { kind: "level", n: 30 }, { filter: "hue-rotate(-104deg) saturate(2.25) brightness(1.38) contrast(1.12)", accent: "#fde68a", accent2: "#312e81" }),
  it("title", "stratega", "Stratega del Varco", "Dieci partite: hai imparato a leggere la guerra.", "♟️", "rara", { kind: "games", n: 10 }),
  it("title", "duellante", "Duellante di Fantàsia", "Quindici partite, in Normale o con amici: il duello è casa tua.", "⚔️", "epica", { kind: "games", n: 15 }),
  it("title", "cacciatore", "Cacciatore di Re", "Centocinquanta pedine nemiche abbattute.", "\uD83C\uDFAF", "epica", { kind: "captures", n: 150 }),
  it("title", "incubo", "Incubo Eroico del Computer", "Sentiero Eroico: sette vittorie in Eroica, il computer ti teme.", "⚔️", "eroica", { kind: "heroicWins", n: 7 }),
  it("title", "dio-fantasia", "Dio di Fantàsia", "Livello 30 del Pass: oltre la leggenda.", "♾️", "leggendaria", { kind: "level", n: 30 }),
  it("frame", "smeraldo", "Cornice di Smeraldo", "Smeraldi del varco intorno al ritratto.", "\uD83D\uDC9A", "epica", { kind: "level", n: 21 }, { accent: "#34d399", accent2: "#022c22" }),
  it("frame", "rubino", "Cornice di Rubino", "Venti vittorie, in Normale o con amici: rubini e oro nero.", "♦️", "epica", { kind: "wins", n: 20 }, { accent: "#fb7185", accent2: "#450a0a" }),
  it("frame", "primordiale", "Cornice Primordiale", "Ametista cosmica e oro eterno, livello 30.", "♾️", "leggendaria", { kind: "level", n: 30 }, { accent: "#c4b5fd", accent2: "#2e1065" }),
  it("emote", "guerrieri", "Voci dei Guerrieri", "Frasi da prima linea per tutte e tre le fazioni.", "⚔️", "rara", { kind: "level", n: 21 }, { phrases: ["⚔️ «Avanzate!»", "\uD83D\uDEE1️ «Tenete la linea!»", "\uD83C\uDFAF «Quel Re è mio.»", "\uD83D\uDD25 «Nessuna pietà!»"] }),
  it("emote", "cortigiani", "Voci di Corte", "Eleganza velenosa dalla corte di Sanguesogno.", "\uD83C\uDFAD", "epica", { kind: "level", n: 25 }, { phrases: ["\uD83C\uDFAD «Che mossa… deliziosa.»", "\uD83C\uDF19 «La corte sta guardando.»", "\uD83E\uDE78 «Un altro sogno da spezzare.»", "⚜️ «Balliamo, mortale?»"] }),
  it("emote", "apocalisse", "Voci dell'Apocalisse", "Trenta vittorie: le tue frasi suonano come profezie.", "\uD83C\uDF0B", "leggendaria", { kind: "wins", n: 30 }, { phrases: ["\uD83C\uDF0B «Il varco si spalanca!»", "♾️ «Ogni mondo cade.»", "\uD83D\uDC8E «Il Cristallo mi ha scelto.»", "\uD83D\uDC51 «Fine della storia.»"] }),
  it("portrait", "regina-oscura", "Regina oscura", "Il ritratto classico della guardiana del Cristallo.", "\uD83C\uDF11", "comune", { kind: "free" }, { artFaction: "oscuri", artType: "queen", accent: "#b79cff", accent2: "#241741" }),
  it("portrait", "signora-mostri", "Signora dei mostri", "La Regina delle Bestie come tuo ritratto.", "\uD83D\uDD25", "rara", { kind: "level", n: 3 }, { artFaction: "bestie", artType: "queen", accent: "#ffab6b", accent2: "#431407" }),
  it("portrait", "fata-abissi", "Fata degli abissi", "La Regina del Trono, tra sogni e trama ipnotica.", "\uD83C\uDF00", "rara", { kind: "level", n: 5 }, { artFaction: "trono", artType: "queen", accent: "#ff8fab", accent2: "#500724" }),
  it("portrait", "regina-cremisi", "Regina Cremisi", "La Regina di Norvaliss, col Talismano resiliente, come tuo ritratto.", "♦️", "rara", { kind: "level", n: 7 }, { artFaction: "norvaliss", artType: "queen", accent: "#4fd8c8", accent2: "#3d0a18" }),
  it("portrait", "re-oscuro", "Re oscuro", "Otto vittorie per portare il volto del Re oscuro.", "\uD83D\uDC51", "epica", { kind: "wins", n: 8 }, { artFaction: "oscuri", artType: "king", accent: "#c4b5fd", accent2: "#1e1b4b" }),
  it("portrait", "re-agghiacciante", "Re agghiacciante", "Otto vittorie, in Normale o con amici, per il Re delle Bestie.", "❄️", "epica", { kind: "wins", n: 8 }, { artFaction: "bestie", artType: "king", accent: "#bae6fd", accent2: "#082f49" }),
  it("portrait", "signore-sanguesogno", "Signore Eroico di Sanguesogno", "Sentiero Eroico: cinque vittorie in Eroica per il Signore del Trono.", "\uD83E\uDE78", "eroica", { kind: "heroicWins", n: 5 }, { artFaction: "trono", artType: "king", accent: "#fbbf24", accent2: "#450a0a" }),
  it("portrait", "regina-cristallo", "Regina del Cristallo", "La Regina oscura trasfigurata dalla luce del Cristallo.", "\uD83D\uDC8E", "leggendaria", { kind: "level", n: 26 }, { artFaction: "oscuri", artType: "queen", filter: "brightness(1.28) saturate(1.7) hue-rotate(-28deg) contrast(1.1)", accent: "#e9d5ff", accent2: "#4c1d95" }),
  it("banner", "varco", "Stendardo del Varco", "Il simbolo del portale sopra la tua fazione.", "\uD83C\uDF00", "comune", { kind: "free" }, { accent: "#8b5cf6", accent2: "#1e1b4b" }),
  it("banner", "luna", "Stendardo Lunare", "Falce d'argento su campo viola notte.", "☾", "rara", { kind: "level", n: 1 }, { accent: "#e8ecff", accent2: "#2a3358" }),
  it("banner", "brace", "Stendardo di Brace", "Fiamma viva su nero carbone.", "\uD83D\uDD25", "rara", { kind: "level", n: 6 }, { accent: "#fb923c", accent2: "#431407" }),
  it("banner", "trono", "Stendardo del Trono", "Bronzo, sangue e sogni della corte Unseelie.", "\uD83E\uDE78", "epica", { kind: "level", n: 12 }, { accent: "#fbbf24", accent2: "#500724" }),
  it("banner", "norvaliss", "Stendardo di Norvaliss", "Ingranaggi d'ottone e circuiti ciano dell'Impero magitecnico.", "⚙️", "epica", { kind: "level", n: 12 }, { accent: "#4fd8c8", accent2: "#06231f" }),
  it("banner", "cristallo", "Stendardo del Cristallo", "La scheggia arcana ricamata in oro e ametista.", "\uD83D\uDC8E", "epica", { kind: "level", n: 22 }, { accent: "#c4b5fd", accent2: "#312e81" }),
  it("banner", "eclissi", "Stendardo dell'Eclissi", "Sole nero e corona rossa: livello 30.", "\uD83C\uDF11", "leggendaria", { kind: "level", n: 30 }, { accent: "#fb7185", accent2: "#090514" }),
  it("aura", "nessuna", "Nessuna aura", "Pedine pulite, senza bagliore aggiuntivo.", "○", "comune", { kind: "free" }),
  it("aura", "lunare", "Aura Lunare", "Un alone d'argento sotto ogni tua pedina.", "☾", "rara", { kind: "level", n: 4 }, { accent: "#c8d4ff", accent2: "#2a3358" }),
  it("aura", "brace", "Aura di Brace", "Le basi ardono come carboni accesi.", "\uD83D\uDD25", "rara", { kind: "level", n: 8 }, { accent: "#fb923c", accent2: "#7c2d12" }),
  it("aura", "sogni", "Aura dei Sogni", "Polvere rosa e azzurra del Trono sotto le pedine.", "\uD83C\uDF19", "epica", { kind: "level", n: 13 }, { accent: "#ff8fab", accent2: "#500724" }),
  it("aura", "circuiti", "Aura di Circuiti", "Circuiti ciano si accendono sotto ogni tua pedina.", "\uD83D\uDD0C", "epica", { kind: "level", n: 14 }, { accent: "#4fd8c8", accent2: "#06231f" }),
  it("aura", "cristallo", "Aura del Cristallo", "Anelli ametista pulsano sotto le tue pedine.", "\uD83D\uDC8E", "epica", { kind: "level", n: 23 }, { accent: "#a78bfa", accent2: "#2e1065" }),
  it("aura", "vuoto", "Aura del Vuoto", "Oro e nero cosmico per le pedine più temute.", "\uD83D\uDD73️", "leggendaria", { kind: "level", n: 29 }, { accent: "#fde68a", accent2: "#000000" }),
  it("cardback", "classico", "Retro del Varco", "Il retro classico delle carte di Fantàsia.", "\uD83C\uDF00", "comune", { kind: "free" }, { accent: "#8b5cf6", accent2: "#140d24" }),
  it("cardback", "luna", "Retro Lunare", "Falce e stelle su viola notte.", "☾", "rara", { kind: "level", n: 3 }, { accent: "#e8ecff", accent2: "#252b52" }),
  it("cardback", "brace", "Retro di Brace", "Carboni e fiamme sul dorso delle carte.", "\uD83D\uDD25", "rara", { kind: "level", n: 9 }, { accent: "#fb923c", accent2: "#2a0e04" }),
  it("cardback", "trono", "Retro di Sanguesogno", "Bronzo antico e sangue rappreso.", "\uD83E\uDE78", "epica", { kind: "level", n: 15 }, { accent: "#fbbf24", accent2: "#3d081a" }),
  it("cardback", "norvaliss", "Retro Magitecnico", "Ingranaggi e circuiti ciano sul dorso delle carte.", "⚙️", "epica", { kind: "level", n: 15 }, { accent: "#4fd8c8", accent2: "#04150f" }),
  it("cardback", "cristallo", "Retro del Cristallo", "Schegge ametista e anelli d'oro.", "\uD83D\uDC8E", "epica", { kind: "level", n: 24 }, { accent: "#c4b5fd", accent2: "#241741" }),
  it("cardback", "primordiale", "Retro Primordiale", "Il dorso definitivo, livello 30.", "♾️", "leggendaria", { kind: "level", n: 30 }, { accent: "#fde68a", accent2: "#090514" }),
  it("victory", "classica", "Vittoria Classica", "Corona e Reliquia, come sempre.", "\uD83D\uDC51", "comune", { kind: "free" }),
  it("victory", "luna", "Trionfo Lunare", "La falce di luna incorona il vincitore.", "☾", "rara", { kind: "level", n: 7 }, { accent: "#e8ecff", accent2: "#2a3358" }),
  it("victory", "brace", "Trionfo di Brace", "Fiamme e brace intorno alla schermata di vittoria.", "\uD83D\uDD25", "rara", { kind: "level", n: 11 }, { accent: "#fb923c", accent2: "#431407" }),
  it("victory", "sogni", "Trionfo dei Sogni", "Sangue, sogni e polvere di fata.", "\uD83C\uDF19", "epica", { kind: "level", n: 17 }, { accent: "#ff8fab", accent2: "#500724" }),
  it("victory", "norvaliss", "Trionfo Magitecnico", "Ingranaggi d'oro e circuiti ciano incoronano il vincitore.", "⚙️", "epica", { kind: "level", n: 17 }, { accent: "#4fd8c8", accent2: "#06231f" }),
  it("victory", "cristallo", "Trionfo del Cristallo", "La scheggia arcana esplode in luce ametista.", "\uD83D\uDC8E", "epica", { kind: "level", n: 26 }, { accent: "#c4b5fd", accent2: "#312e81" }),
  it("victory", "apocalisse", "Apocalisse di Fantàsia", "Eclissi, oro e vuoto: la vittoria definitiva.", "\uD83C\uDF11", "leggendaria", { kind: "level", n: 30 }, { accent: "#fde68a", accent2: "#090514" }),
  it("music", "torre", "Tema Luna di Sangue", "Il tema del menù: arpa, campane e cuore di tamburo sotto la luna piena. In battaglia suona il tema della fazione di turno, in Collezione resta calma.", "\uD83C\uDF39", "comune", { kind: "free" }),
  it("music", "luna", "Ambient Lunare", "Accordi più chiari e campane d'argento.", "☾", "rara", { kind: "level", n: 6 }, { accent: "#e8ecff", accent2: "#252b52" }),
  it("music", "brace", "Ambient di Brace", "Toni bassi, tamburi lontani e fuoco vivo.", "\uD83D\uDD25", "rara", { kind: "level", n: 12 }, { accent: "#fb923c", accent2: "#431407" }),
  it("music", "corte", "Ambient della Corte", "Valzer onirico e campane stonate di Sanguesogno.", "\uD83C\uDFAD", "epica", { kind: "level", n: 18 }, { accent: "#ff8fab", accent2: "#500724" }),
  it("music", "archivio", "Ambient dell'Archivio", "Ingranaggi lontani, circuiti che respirano e campane di metallo.", "⚙️", "epica", { kind: "level", n: 19 }, { accent: "#4fd8c8", accent2: "#06231f" }),
  it("music", "cattedrale", "Ambient della Cattedrale", "Organo morbido, cori sintetizzati e vetrate sonore.", "⛪", "epica", { kind: "level", n: 25 }, { accent: "#fde68a", accent2: "#3b2f2f" }),
  it("music", "vuoto", "Ambient del Vuoto", "Drone cosmico e arpa rarefatta oltre il varco.", "\uD83D\uDD73️", "leggendaria", { kind: "level", n: 30 }, { accent: "#c4b5fd", accent2: "#000000" }),
  it("title", "sfida-eroica", "Sfida Eroica", "Sentiero Eroico: la prima vittoria in Eroica ti dà un nome.", "⚔️", "eroica", { kind: "heroicWins", n: 1 }),
  it("emote", "eroiche", "Voci Eroiche", "Frasi da eroe: solo chi ha battuto l'Eroica può lanciarle.", "⚔️", "eroica", { kind: "heroicWins", n: 1 }, { phrases: ["⚔️ «In Eroica non si arretra!»", "\uD83D\uDC51 «Il computer ha tremato.»", "\uD83D\uDC8E «Questa vittoria è scolpita nel Cristallo.»", "\uD83D\uDD25 «Ancora. Più forte.»"] }),
  it("banner", "eroico", "Stendardo Eroico", "Oro, cremisi e una spada: sventola solo per gli eroi.", "⚔️", "eroica", { kind: "heroicWins", n: 1 }, { accent: "#ffd166", accent2: "#5f0f1d" }),
  it("dice", "eroici", "Dadi dell'Eroe", "Ossidiana e oro fuso: i dadi di chi ha vinto in Eroica.", "⚔️", "eroica", { kind: "heroicWins", n: 2 }, { accent: "#ffd166", accent2: "#1a0b12" }),
  it("aura", "eroica", "Aura Eroica", "Un anello d'oro e cremisi pulsa sotto le tue pedine.", "⚔️", "eroica", { kind: "heroicWins", n: 2 }, { accent: "#ffd166", accent2: "#5f0f1d" }),
  it("skinOscuri", "eroica", "Guardiani Eroici", "Armature nere bordate d'oro eroico e luce cremisi.", "⚔️", "eroica", { kind: "heroicWins", n: 3 }, { filter: "brightness(1.08) saturate(1.85) hue-rotate(-34deg) contrast(1.24)", accent: "#ffd166", accent2: "#3d0a18" }),
  it("skinBestie", "eroica", "Bestie Eroiche", "Pelle di brace, corna d'oro e occhi da incubo eroico.", "⚔️", "eroica", { kind: "heroicWins", n: 3 }, { filter: "brightness(1.16) saturate(2.2) hue-rotate(-18deg) contrast(1.26)", accent: "#ff9f1c", accent2: "#450a0a" }),
  it("skinTrono", "eroica", "Fate Eroiche", "Bronzo incandescente, sangue luminoso e occhi azzurri da leggenda.", "⚔️", "eroica", { kind: "heroicWins", n: 3 }, { filter: "brightness(1.2) saturate(2.05) hue-rotate(-12deg) contrast(1.22)", accent: "#ffe08a", accent2: "#500724" }),
  it("skinNorvaliss", "eroica", "Norvaliss Eroica", "Acciaio, oro eroico e circuiti ciano in sovraccarico.", "⚔️", "eroica", { kind: "heroicWins", n: 3 }, { filter: "brightness(1.18) saturate(2.1) hue-rotate(-6deg) contrast(1.24)", accent: "#4fd8c8", accent2: "#3d0a18" }),
  it("board", "arena-eroica", "Arena Eroica", "Marmo nero, oro e cremisi: il campo di chi sfida l'Eroica.", "\uD83C\uDFDF️", "eroica", { kind: "heroicWins", n: 5 }, { accent: "#f6d365", accent2: "#2b0a14" }),
  it("effect", "eroico", "Esplosione Eroica", "Le pedine cadute esplodono in spade di luce dorata.", "\uD83D\uDCA5", "eroica", { kind: "heroicWins", n: 5 }, { accent: "#ffd166", accent2: "#5f0f1d" }),
  it("frame", "eroica", "Cornice Eroica", "Oro martellato e rubini: intorno solo ai veri eroi.", "⚔️", "eroica", { kind: "heroicWins", n: 7 }, { accent: "#ffd166", accent2: "#5f0f1d" }),
  it("cardback", "eroico", "Retro Eroico", "Spada, corona e Cristallo sul dorso delle tue carte.", "⚔️", "eroica", { kind: "heroicWins", n: 7 }, { accent: "#ffd166", accent2: "#2b0a14" }),
  it("victory", "eroica", "Trionfo Eroico", "Corona d'oro, spade incrociate e pioggia cremisi.", "\uD83C\uDFC6", "eroica", { kind: "heroicWins", n: 10 }, { accent: "#ffd166", accent2: "#5f0f1d" }),
  it("music", "eroica", "Ambient Eroico", "Tamburi di guerra, coro epico e arpa tesa oltre il varco.", "⚔️", "eroica", { kind: "heroicWins", n: 10 }, { accent: "#ffd166", accent2: "#2b0a14" }),
  it("portrait", "regina-eroica", "Regina Eroica Oscura", "Quindici vittorie Eroica: la Regina ti presta il volto.", "\uD83D\uDC51", "eroica", { kind: "heroicWins", n: 15 }, { artFaction: "oscuri", artType: "queen", filter: "brightness(1.18) saturate(1.9) hue-rotate(-30deg) contrast(1.18)", accent: "#ffd166", accent2: "#2e1065" }),
  it("portrait", "signora-eroica", "Signora Eroica dei Mostri", "Quindici vittorie Eroica: le Bestie ti riconoscono.", "\uD83D\uDC51", "eroica", { kind: "heroicWins", n: 15 }, { artFaction: "bestie", artType: "queen", filter: "brightness(1.2) saturate(2.1) hue-rotate(-16deg) contrast(1.2)", accent: "#ff9f1c", accent2: "#450a0a" }),
  it("portrait", "fata-eroica", "Fata Eroica degli Abissi", "Quindici vittorie Eroica: la corte Unseelie si inchina.", "\uD83D\uDC51", "eroica", { kind: "heroicWins", n: 15 }, { artFaction: "trono", artType: "queen", filter: "brightness(1.22) saturate(2) hue-rotate(-10deg) contrast(1.18)", accent: "#ffe08a", accent2: "#500724" }),
  it("portrait", "regina-cremisi-eroica", "Regina Cremisi Eroica", "Quindici vittorie Eroica: l'Impero magitecnico ti riconosce.", "\uD83D\uDC51", "eroica", { kind: "heroicWins", n: 15 }, { artFaction: "norvaliss", artType: "queen", filter: "brightness(1.2) saturate(2.05) hue-rotate(-8deg) contrast(1.2)", accent: "#4fd8c8", accent2: "#3d0a18" }),
  it("relic", "eroe-eterno", "Cristallo dell'Eroe Eterno", "Venti vittorie Eroica: il Cristallo brucia d'oro e cremisi.", "⚔️", "eroica", { kind: "heroicWins", n: 20 }, { filter: "hue-rotate(126deg) saturate(2.35) brightness(1.28) contrast(1.2)", accent: "#ffd166", accent2: "#5f0f1d" }),
  it("title", "eroe-fantasia", "Eroe di Fantàsia", "Venti vittorie in Eroica: Fantàsia ti chiama eroe.", "\uD83C\uDFC6", "eroica", { kind: "heroicWins", n: 20 }),
  it("board", "trono-eroe", "Trono dell'Eroe", "Oro massiccio e velluto cremisi sopra il varco.", "\uD83D\uDC51", "eroica", { kind: "heroicWins", n: 25 }, { accent: "#ffe8a3", accent2: "#3d0a18" }),
  it("dice", "destino-eroico", "Dadi del Destino Eroico", "Rubino, oro e vuoto: sembrano sapere già chi vincerà.", "\uD83C\uDFB2", "eroica", { kind: "heroicWins", n: 25 }, { accent: "#fff3c4", accent2: "#450a0a" }),
  it("title", "leggenda-eroica", "Leggenda Eroica", "Trenta vittorie in Eroica: oltre l'eroe, la leggenda.", "♾️", "eroica", { kind: "heroicWins", n: 30 }),
  it("relic", "cuore-eroico", "Cuore Eroico di Fantàsia", "Trenta vittorie Eroica: il cuore del mondo batte per te.", "\uD83D\uDC8E", "eroica", { kind: "heroicWins", n: 30 }, { filter: "hue-rotate(-118deg) saturate(2.5) brightness(1.45) contrast(1.16)", accent: "#fff3c4", accent2: "#7f1d1d" }),
  it("victory", "apoteosi-eroica", "Apoteosi Eroica", "Il varco si apre in oro: la vittoria definitiva dell'eroe.", "♾️", "eroica", { kind: "heroicWins", n: 30 }, { accent: "#fff3c4", accent2: "#450a0a" })
];
var DEFAULT_EQUIPPED = {
  skinOscuri: "classica",
  skinBestie: "classica",
  skinTrono: "classica",
  skinNorvaliss: "classica",
  board: "torre",
  dice: "gotici",
  effect: "classico",
  relic: "fantasia",
  title: "novizio",
  frame: "argento",
  emote: "classiche",
  portrait: "regina-oscura",
  banner: "varco",
  aura: "nessuna",
  cardback: "classico",
  victory: "classica",
  music: "torre"
};
function itemOf(category, id) {
  return CATALOG.find((i) => i.category === category && i.id === id) ?? null;
}
function reqLabel(req) {
  switch (req.kind) {
    case "free":
      return "Disponibile da subito";
    case "level":
      return `Pass Battaglia livello ${req.n}`;
    case "wins":
      return `${req.n} vittorie`;
    case "games":
      return `${req.n} partite giocate`;
    case "captures":
      return `${req.n} pedine nemiche abbattute`;
    case "heroicWins":
      return req.n === 1 ? "Sentiero Eroico · 1 vittoria in Eroica" : `Sentiero Eroico · ${req.n} vittorie in Eroica`;
  }
}
function reqProgress(req, s) {
  let progress;
  switch (req.kind) {
    case "free":
      progress = [1, 1];
      break;
    case "level":
      progress = [Math.min(levelOf(s.xp), req.n), req.n];
      break;
    case "wins":
      progress = [Math.min(s.wins, req.n), req.n];
      break;
    case "games":
      progress = [Math.min(s.games, req.n), req.n];
      break;
    case "captures":
      progress = [Math.min(s.captures, req.n), req.n];
      break;
    case "heroicWins":
      progress = [Math.min(s.heroicWins, req.n), req.n];
      break;
  }
  return s.creator ? [progress[1], progress[1]] : progress;
}
function isUnlocked(item, s) {
  if (s.creator)
    return true;
  const [cur, goal] = reqProgress(item.req, s);
  return cur >= goal;
}
function sanitizeEquipped(raw, s) {
  const out = { ...DEFAULT_EQUIPPED };
  if (raw && typeof raw === "object") {
    const r = raw;
    Object.keys(DEFAULT_EQUIPPED).forEach((cat) => {
      const id = r[cat];
      if (typeof id === "string") {
        const item = itemOf(cat, id);
        if (item && isUnlocked(item, s))
          out[cat] = id;
      }
    });
  }
  return out;
}
var ALL_PHRASES = CATALOG.filter((i) => i.category === "emote").flatMap((i) => i.phrases ?? []);
var ach = (id, name, desc, icon, req, reward) => ({ id, name, desc, icon, req, reward });
var ACHIEVEMENTS = [
  ach("prima-guerra", "Prima guerra", "Completa la tua prima partita.", "⚔️", { kind: "games", n: 1 }, "Inizia la scalata del Pass Battaglia"),
  ach("prima-vittoria", "Primo Re caduto", "Vinci la tua prima partita.", "\uD83D\uDC51", { kind: "wins", n: 1 }, "Carte extra a ogni vittoria"),
  ach("stratega", "Stratega del Varco", "Gioca 10 partite.", "♟️", { kind: "games", n: 10 }, "Titolo Stratega del Varco"),
  ach("veterano", "Veterano di Fantàsia", "Gioca 25 partite.", "\uD83D\uDEE1️", { kind: "games", n: 25 }, "Cristallo di Sangue"),
  ach("instancabile", "Instancabile", "Gioca 50 partite.", "\uD83C\uDF0C", { kind: "games", n: 50 }, "Cristallo Aurora"),
  ach("guardiano", "Guardiano del Cristallo", "Vinci 5 partite.", "\uD83D\uDC8E", { kind: "wins", n: 5 }, "Titolo Guardiano del Cristallo"),
  ach("signore-caos", "Signore del Caos", "Vinci 10 partite.", "\uD83D\uDE08", { kind: "wins", n: 10 }, "Titolo Signore del Caos"),
  ach("erede", "Erede di Sanguesogno", "Vinci 15 partite.", "⚜️", { kind: "wins", n: 15 }, "Titolo Erede di Sanguesogno e Cristallo Spettrale"),
  ach("apocalisse", "Voce dell'Apocalisse", "Vinci 30 partite.", "\uD83C\uDF0B", { kind: "wins", n: 30 }, "Pacchetto Voci dell'Apocalisse"),
  ach("leggenda-viva", "Leggenda viva", "Vinci 40 partite.", "♾️", { kind: "wins", n: 40 }, "Cristallo Eterno"),
  ach("duellante", "Duellante di Fantàsia", "Gioca 15 partite, in Normale o con amici.", "⚔️", { kind: "games", n: 15 }, "Titolo Duellante di Fantàsia"),
  ach("campione-online", "Campione di Fantàsia", "Vinci 5 partite, in Normale o con amici.", "\uD83C\uDFC6", { kind: "wins", n: 5 }, "Cornice di brace"),
  ach("re-online", "Sovrano delle sfide", "Vinci 20 partite, in Normale o con amici.", "♦️", { kind: "wins", n: 20 }, "Cornice di Rubino"),
  ach("mietitore", "Mietitore", "Abbatti 75 pedine nemiche.", "⚔️", { kind: "captures", n: 75 }, "Titolo Mietitore"),
  ach("cacciatore-re", "Cacciatore di Re", "Abbatti 150 pedine nemiche.", "\uD83C\uDFAF", { kind: "captures", n: 150 }, "Titolo Cacciatore di Re"),
  ach("prima-eroica", "Prima vittoria Eroica", "Batti il computer in Eroica per la prima volta.", "⚔️", { kind: "heroicWins", n: 1 }, "Titolo Sfida Eroica, Voci Eroiche e Stendardo Eroico"),
  ach("sovrano-sogni", "Sovrano dei Sogni", "Batti il computer in Eroica 3 volte.", "\uD83E\uDE78", { kind: "heroicWins", n: 3 }, "Titolo Sovrano dei Sogni e skin Eroiche delle quattro fazioni"),
  ach("incubo-computer", "Incubo Eroico del computer", "Batti il computer in Eroica 7 volte.", "⚔️", { kind: "heroicWins", n: 7 }, "Titolo Incubo Eroico, Cornice Eroica e Retro Eroico"),
  ach("temprato-inferno", "Temprato nell'inferno eroico", "Batti il computer in Eroica 10 volte.", "\uD83D\uDE08", { kind: "heroicWins", n: 10 }, "Cristallo Eroico Infernale, Trionfo Eroico e Ambient Eroico"),
  ach("eroe-fantasia", "Eroe di Fantàsia", "Batti il computer in Eroica 20 volte.", "\uD83C\uDFC6", { kind: "heroicWins", n: 20 }, "Cristallo dell'Eroe Eterno e titolo Eroe di Fantàsia"),
  ach("leggenda-eroica", "Leggenda Eroica", "Batti il computer in Eroica 30 volte.", "♾️", { kind: "heroicWins", n: 30 }, "Cuore Eroico di Fantàsia, Apoteosi Eroica e titolo Leggenda Eroica"),
  ach("pass-completo", "Pass completato", "Raggiungi il livello 20 del Pass Battaglia.", "\uD83C\uDF96️", { kind: "level", n: 20 }, "Regno in Fiamme, Cristallo del Vuoto e Leggenda di Fantàsia"),
  ach("dio-fantasia", "Dio di Fantàsia", "Raggiungi il livello 30 del Pass Battaglia.", "♾️", { kind: "level", n: 30 }, "Regno Primordiale, Cristallo Primordiale e titolo Dio di Fantàsia")
];
function achievementDone(a, s) {
  if (s.creator)
    return true;
  const [cur, goal] = reqProgress(a.req, s);
  return cur >= goal;
}
var CARD_RARITY = {
  pawn: { rarity: "comune", weight: 30 },
  rook: { rarity: "rara", weight: 14 },
  knight: { rarity: "rara", weight: 14 },
  bishop: { rarity: "rara", weight: 14 },
  queen: { rarity: "epica", weight: 7 },
  king: { rarity: "leggendaria", weight: 3 }
};
var BASE_CARDS = ["oscuri", "bestie", "trono", "norvaliss"].flatMap((faction) => ["pawn", "rook", "knight", "bishop", "queen", "king"].map((type) => ({
  key: `${faction}-${type}`,
  faction,
  type,
  rarity: CARD_RARITY[type].rarity,
  weight: CARD_RARITY[type].weight
})));
var SPECIAL_CARDS = ["oscuri", "bestie", "trono", "norvaliss"].flatMap((faction) => ["queen", "king"].flatMap((type) => [
  {
    key: `${faction}-${type}-luna`,
    faction,
    type,
    rarity: "leggendaria",
    weight: type === "queen" ? 1.6 : 1.1,
    edition: "luna",
    editionLabel: "Luna di Sangue"
  },
  {
    key: `${faction}-${type}-cristallo`,
    faction,
    type,
    rarity: "reliquia",
    weight: type === "queen" ? 0.8 : 0.55,
    edition: "cristallo",
    editionLabel: "Cristallo Primordiale"
  }
]));
var HEROIC_CARDS = ["oscuri", "bestie", "trono", "norvaliss"].flatMap((faction) => ["queen", "king"].map((type) => ({
  key: `${faction}-${type}-eroica`,
  faction,
  type,
  rarity: "eroica",
  weight: type === "queen" ? 1.4 : 1,
  edition: "eroica",
  editionLabel: "Eroica"
})));
var CARDS = [...BASE_CARDS, ...SPECIAL_CARDS, ...HEROIC_CARDS];
var STANDARD_CARDS = [...BASE_CARDS, ...SPECIAL_CARDS];
var HEROIC_CARD_DEFS = HEROIC_CARDS;
function cardOf(key) {
  return CARDS.find((c) => c.key === key) ?? null;
}
function allCardsOwned(owned) {
  const out = { ...owned };
  for (const card of CARDS) {
    const cur = out[card.key] ?? { n: 0, foil: 0 };
    out[card.key] = { n: Math.max(1, cur.n), foil: Math.max(1, cur.foil) };
  }
  return out;
}
function drawCard(foilChance, pool = STANDARD_CARDS) {
  const total = pool.reduce((a, c) => a + c.weight, 0);
  let roll = Math.random() * total;
  let picked = pool[0];
  for (const c of pool) {
    roll -= c.weight;
    if (roll <= 0) {
      picked = c;
      break;
    }
  }
  return { key: picked.key, foil: Math.random() < foilChance };
}
export {
  ACHIEVEMENTS,
  ALL_PHRASES,
  CARDS,
  CATALOG,
  CATEGORY_LABEL,
  DEFAULT_EQUIPPED,
  HEROIC_CARD_DEFS,
  HEROIC_MAX_WINS,
  HEROIC_MILESTONES,
  PASS_MAX_LEVEL,
  SEASON_NAME,
  STANDARD_CARDS,
  XP_PER_LEVEL,
  achievementDone,
  allCardsOwned,
  cardOf,
  drawCard,
  effectiveLevel,
  heroicRank,
  isHeroicItem,
  isUnlocked,
  itemOf,
  levelOf,
  nextHeroicMilestone,
  reqLabel,
  reqProgress,
  sanitizeEquipped
};
