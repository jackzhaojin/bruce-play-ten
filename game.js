/* =========================================================
   PLAY TEN — The Card Game of Golf… plus TEN!
   Top Golf theme · 10 holes · 2-5 players · lowest score wins
   ========================================================= */

'use strict';

/* ---------- Card definitions ---------- */

const CARD_TYPES = {
  // Special bonus cards (negative = good). Fewer copies = better card.
  'white':  { name: 'White',  value: -20, count: 1, special: true },
  'blue':   { name: 'Blue',   value: -15, count: 1, special: true },
  'brown':  { name: 'Brown',  value: -10, count: 1, special: true },
  'green':  { name: 'Green',  value: -9,  count: 1, special: true },
  'yellow': { name: 'Yellow', value: -5,  count: 2, special: true },
  'red':    { name: 'Red',    value: -1,  count: 4, special: true },
  // Regular cards, 8 copies each
  'any-target':    { name: 'Any Target',    value: 0,  count: 8, icon: '🎯' },
  'strike':        { name: 'Strike',        value: 1,  count: 8, icon: '🎳' },
  'birdie':        { name: 'Birdie',        value: 2,  count: 8, icon: '🐦' },
  'fastball':      { name: 'Fastball',      value: 3,  count: 8, icon: '⚾' },
  'four':          { name: 'Four',          value: 4,  count: 8, balls: 4,  ballColor: '#e63946' },
  'five':          { name: 'Five',          value: 5,  count: 8, balls: 5,  ballColor: '#f77f00' },
  'six':           { name: 'Six',           value: 6,  count: 8, balls: 6,  ballColor: '#fcbf49' },
  'seven':         { name: 'Seven',         value: 7,  count: 8, balls: 7,  ballColor: '#2a9d8f' },
  'eight':         { name: 'Eight',         value: 8,  count: 8, balls: 8,  ballColor: '#457b9d' },
  'nine':          { name: 'Nine',          value: 9,  count: 8, balls: 9,  ballColor: '#7b2cbf' },
  'ten':           { name: 'Ten',           value: 10, count: 8, balls: 10, ballColor: '#ff70a6' },
  'no-targets':    { name: 'No Targets',    value: 11, count: 8, icon: '🚫' },
  'out-of-bounds': { name: 'Out of Bounds', value: 12, count: 8, icon: '🚧' },
  'net-hazard':    { name: 'Net Hazard',    value: 13, count: 8, icon: '🕸️' },
  'game-over':     { name: 'Game Over',     value: 14, count: 8, icon: '🎮' },
  'time-up':       { name: 'Time Up',       value: 15, count: 8, icon: '⏰' },
};

// Cards eligible for the Four-of-a-Kind (-5) bonus: Any Target and the
// number cards. The high "target" cards (No Targets..Time Up) are excluded
// by the rules. Red has its own four-card rule (also -5).
const FOUR_KIND_ELIGIBLE = new Set([
  'any-target', 'strike', 'birdie', 'fastball', 'four', 'five', 'six',
  'seven', 'eight', 'nine', 'ten',
]);

const AI_NAMES = ['Chip', 'Birdie Bot', 'Ace', 'Putter'];
const SAVE_KEY = 'playTenSave';
const TOTAL_HOLES = 10;
const AI_DELAY = 950;

/* ---------- State ---------- */

let S = null;          // full game state (serialized to localStorage)
let aiTimer = null;    // pending AI timeout

function freshMenuState() {
  return { screen: 'menu' };
}

function cardValue(id) { return CARD_TYPES[id].value; }

function buildDeck() {
  const deck = [];
  for (const [id, t] of Object.entries(CARD_TYPES)) {
    for (let i = 0; i < t.count; i++) deck.push(id);
  }
  return deck;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ---------- Game setup ---------- */

function newGame(numPlayers) {
  const players = [{ name: 'You', isHuman: true }];
  for (let i = 0; i < numPlayers - 1; i++) {
    players.push({ name: AI_NAMES[i], isHuman: false });
  }
  players.forEach(p => { p.holeScores = []; });

  // Pick the dealer: everyone draws a card, lowest card deals.
  const pickDeck = shuffle(buildDeck());
  const draws = players.map((p, i) => ({ idx: i, card: pickDeck[i] }));
  let dealer = draws[0];
  for (const d of draws) {
    if (cardValue(d.card) < cardValue(dealer.card)) dealer = d;
  }

  S = {
    screen: 'dealerPick',
    players,
    numPlayers,
    hole: 1,
    dealerIdx: dealer.idx,
    dealerDraws: draws,
    deck: [], discard: [],
    currentPlayer: 0,
    phase: null,
    held: null,           // { card, from: 'deck' }
    endedBy: null,        // player idx that triggered round end
    pendingLastTurns: null,
    lastHoleResults: null,
  };
  save();
  render();
}

function startHole() {
  const deck = shuffle(buildDeck());
  for (const p of S.players) {
    p.grid = [];
    for (let i = 0; i < 8; i++) p.grid.push({ card: deck.pop(), faceUp: false });
  }
  // AI players flip 2 random cards right away; the human picks their own 2.
  for (const p of S.players) {
    if (!p.isHuman) {
      const spots = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 2);
      spots.forEach(i => { p.grid[i].faceUp = true; });
    }
  }
  S.deck = deck;
  S.discard = [deck.pop()];
  S.screen = 'game';
  S.phase = 'initFlip';               // human must flip 2 cards
  S.currentPlayer = (S.dealerIdx + 1) % S.players.length; // player after dealer goes first
  S.held = null;
  S.endedBy = null;
  S.pendingLastTurns = null;
  S.message = 'Turn over any 2 of your cards to start the hole!';
  save();
  render();
}

/* ---------- Scoring ---------- */

// Score one 8-card grid (2 rows x 4 columns; slot i pairs with slot i+4).
// Returns { total, lines[] } where lines describe the breakdown.
// Designer rulings applied (open questions in the requirements doc):
//  Q4: replacing a face-down card flips + discards it, even if a match forms.
//  Q6: "four of a kind" = two matched columns of the same card (4 cards
//      anywhere in your grid, arranged as two column pairs).
//  Q7: "three pairs" = three matched columns.
//  Q8: matched reds cancel to 0 AND give -2 on top.
function scoreGrid(grid) {
  const lines = [];
  let total = 0;
  const matchedCols = []; // card id per matched column

  for (let c = 0; c < 4; c++) {
    const a = grid[c], b = grid[c + 4];
    if (a.card === b.card && a.card !== 'any-target') {
      matchedCols.push(a.card);
      lines.push({ text: `Column ${c + 1}: two ${CARD_TYPES[a.card].name}s cancel out`, pts: 0 });
      if (a.card === 'red') {
        total += -2;
        lines.push({ text: 'Red pair bonus', pts: -2, bonus: true });
      } else if (a.card === 'yellow') {
        total += -10;
        lines.push({ text: 'Yellow pair bonus', pts: -10, bonus: true });
      }
    } else {
      const pts = cardValue(a.card) + cardValue(b.card);
      total += pts;
      if (a.card === b.card) {
        matchedCols.push(a.card); // any-target pair: no cancel needed (0+0) but counts as a pair
        lines.push({ text: `Column ${c + 1}: two Any Targets (always 0)`, pts: 0 });
      } else {
        lines.push({ text: `Column ${c + 1}: ${CARD_TYPES[a.card].name} + ${CARD_TYPES[b.card].name}`, pts });
      }
    }
  }

  // All 8 matching → -20 (replaces the smaller combo bonuses)
  if (matchedCols.length === 4 && new Set(matchedCols).size === 1) {
    total += -20;
    lines.push({ text: 'ALL 8 CARDS MATCH!', pts: -20, bonus: true });
    return { total, lines };
  }

  // Three (or more) matched pairs → -10
  if (matchedCols.length >= 3) {
    total += -10;
    lines.push({ text: 'Three pairs bonus', pts: -10, bonus: true });
  }

  // Four of a kind (two matched columns of the same card) → -5
  const counts = {};
  matchedCols.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
  for (const [id, n] of Object.entries(counts)) {
    if (n >= 2 && (FOUR_KIND_ELIGIBLE.has(id) || id === 'red')) {
      total += -5;
      lines.push({ text: `Four ${CARD_TYPES[id].name}s bonus`, pts: -5, bonus: true });
    }
  }

  return { total, lines };
}

/* ---------- Save / load ---------- */

function save() {
  try {
    if (S && S.screen !== 'menu' && S.screen !== 'claude' && S.screen !== 'gameOver') {
      localStorage.setItem(SAVE_KEY, JSON.stringify(S));
    }
  } catch (e) { /* storage full/blocked — game still playable */ }
}

function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function continueGame() {
  const saved = loadSave();
  if (!saved) return;
  S = saved;
  render();
  // If we saved in the middle of an AI's turn, restart that turn cleanly.
  if (S.screen === 'game' && S.phase !== 'initFlip') {
    const p = S.players[S.currentPlayer];
    if (!p.isHuman) {
      S.held = null;
      S.phase = 'awaitDraw';
      scheduleAI();
    }
  }
}

/* ---------- Turn flow ---------- */

function currentP() { return S.players[S.currentPlayer]; }

function faceUpCount(p) { return p.grid.filter(s => s.faceUp).length; }

function beginTurns() {
  S.phase = 'awaitDraw';
  announceTurn();
}

function announceTurn() {
  const p = currentP();
  if (p.isHuman) {
    S.message = S.endedBy !== null
      ? 'Last turn! Draw from the deck or take the discard.'
      : 'Your turn — draw from the deck or take the top discard.';
  } else {
    S.message = `${p.name} is thinking…`;
  }
  save();
  render();
  if (!p.isHuman) scheduleAI();
}

function drawFromDeck() {
  if (S.deck.length === 0) reshuffleDiscardIntoDeck();
  const card = S.deck.pop();
  S.held = { card, from: 'deck' };
  S.phase = 'holdingDeck';
  return card;
}

function takeFromDiscard() {
  const card = S.discard.pop();
  S.held = { card, from: 'discard' };
  S.phase = 'holdingDiscard';
  return card;
}

function reshuffleDiscardIntoDeck() {
  if (S.discard.length <= 1) return; // shouldn't happen with a 138-card deck
  const top = S.discard.pop();
  S.deck = shuffle(S.discard);
  S.discard = [top];
}

// Replace the card at slot i with the held card. The old card is flipped
// face-up (if it wasn't) and discarded — even if the new card makes a match.
function placeHeld(p, i) {
  const old = p.grid[i].card;
  p.grid[i] = { card: S.held.card, faceUp: true };
  S.discard.push(old);
  S.held = null;
}

// Discard the held (deck-drawn) card without using it.
function discardHeld() {
  S.discard.push(S.held.card);
  S.held = null;
}

function endTurn() {
  const p = currentP();

  // A player with all 8 cards face-up ends the round for everyone.
  if (S.endedBy === null && faceUpCount(p) === 8) {
    S.endedBy = S.currentPlayer;
    S.pendingLastTurns = S.players.map((_, i) => i).filter(i => i !== S.currentPlayer);
    S.message = `${p.isHuman ? 'You' : p.name} flipped all 8 cards! Everyone else gets one last turn.`;
  } else if (S.endedBy !== null && S.pendingLastTurns) {
    S.pendingLastTurns = S.pendingLastTurns.filter(i => i !== S.currentPlayer);
  }

  if (S.endedBy !== null && S.pendingLastTurns && S.pendingLastTurns.length === 0) {
    finishHole();
    return;
  }

  // Advance to the next player who still gets a turn.
  do {
    S.currentPlayer = (S.currentPlayer + 1) % S.players.length;
  } while (S.endedBy !== null && !S.pendingLastTurns.includes(S.currentPlayer));

  S.phase = 'awaitDraw';
  announceTurn();
}

function finishHole() {
  // Flip everything face-up and score.
  for (const p of S.players) p.grid.forEach(s => { s.faceUp = true; });

  const results = S.players.map(p => {
    const r = scoreGrid(p.grid);
    p.holeScores.push(r.total);
    return { name: p.name, ...r };
  });
  S.lastHoleResults = results;
  S.screen = 'scoreboard';
  S.phase = null;
  S.held = null;

  if (S.hole >= TOTAL_HOLES) {
    S.gameDone = true;
    clearSave(); // finished games don't need resuming
  } else {
    save();
  }
  render();
}

function nextHole() {
  S.hole += 1;
  S.dealerIdx = (S.dealerIdx + 1) % S.players.length; // deal rotates each hole
  startHole();
}

/* ---------- Human actions ---------- */

function humanFlipInit(i) {
  const p = S.players[0];
  if (p.grid[i].faceUp) return;
  p.grid[i].faceUp = true;
  if (faceUpCount(p) >= 2) {
    beginTurns();
  } else {
    S.message = 'Pick 1 more card to turn over.';
    save();
    render();
  }
}

function humanDrawDeck() {
  drawFromDeck();
  S.message = 'You drew a card. Tap a card in your grid to swap it in, or tap the discard pile to throw it away.';
  save();
  render();
}

function humanTakeDiscard() {
  takeFromDiscard();
  S.message = 'You took the discard — you MUST swap it into your grid. Tap any card (face-up or face-down).';
  save();
  render();
}

function humanPlace(i) {
  placeHeld(S.players[0], i);
  endTurn();
}

function humanDiscardDrawn() {
  discardHeld();
  S.phase = 'mustFlip';
  if (faceUpCount(S.players[0]) >= 7) {
    S.message = 'Tap a face-down card to flip it — or press Skip to pass without flipping.';
  } else {
    S.message = 'You discarded it. Now tap any face-down card to turn it over.';
  }
  save();
  render();
}

function humanFlip(i) {
  const p = S.players[0];
  if (p.grid[i].faceUp) return;
  p.grid[i].faceUp = true;
  endTurn();
}

// Skip = draw-and-discarded already, now pass without flipping (needs 7 face-up).
function humanSkipFlip() {
  endTurn();
}

// End Game button: ends the round for everyone; others get one last turn.
function humanEndGame() {
  if (S.endedBy !== null) return;
  S.endedBy = 0;
  S.pendingLastTurns = S.players.map((_, i) => i).filter(i => i !== 0);
  S.message = 'You ended the round! Everyone else gets one last turn.';
  S.held = null;
  do {
    S.currentPlayer = (S.currentPlayer + 1) % S.players.length;
  } while (!S.pendingLastTurns.includes(S.currentPlayer));
  S.phase = 'awaitDraw';
  announceTurn();
}

/* ---------- AI ---------- */

function scheduleAI() {
  clearTimeout(aiTimer);
  aiTimer = setTimeout(aiTakeTurn, AI_DELAY);
}

// Value of the card sitting in a slot from the AI's point of view.
// Face-down cards are treated as an average draw (~6.5).
function slotCost(p, i) {
  const s = p.grid[i];
  return s.faceUp ? cardValue(s.card) : 6.5;
}

// How many points the grid improves if `card` goes into slot i.
// Accounts for making (or breaking) a column match.
function placementGain(p, i, card) {
  const partner = (i + 4) % 8;
  const ps = p.grid[partner];
  const cur = slotCost(p, i);
  let newCost = cardValue(card);

  if (ps.faceUp && ps.card === card && card !== 'any-target') {
    // Completing a match: both cards cancel; partner's points vanish too.
    newCost = -cardValue(ps.card);
    if (card === 'red') newCost -= 2;
    if (card === 'yellow') newCost -= 10;
  } else if (ps.faceUp && p.grid[i].faceUp && p.grid[i].card === ps.card && ps.card !== 'any-target') {
    // Breaking an existing match: partner's points come back.
    newCost = cardValue(card) + cardValue(ps.card);
  }
  return cur - newCost; // positive = improvement
}

function bestPlacement(p, card) {
  let best = { gain: -Infinity, idx: -1 };
  for (let i = 0; i < 8; i++) {
    const gain = placementGain(p, i, card);
    if (gain > best.gain) best = { gain, idx: i };
  }
  return best;
}

function aiTakeTurn() {
  if (!S || S.screen !== 'game') return;
  const p = currentP();
  if (p.isHuman) return;

  const topDiscard = S.discard[S.discard.length - 1];
  const discardBest = topDiscard !== undefined ? bestPlacement(p, topDiscard) : { gain: -Infinity };

  // Take the discard only when it clearly helps (completes a match or is a
  // solid improvement) — remember: taking it means you MUST use it.
  const discardCompletesMatch = topDiscard !== undefined && (() => {
    const i = discardBest.idx, partner = (i + 4) % 8;
    return p.grid[partner].faceUp && p.grid[partner].card === topDiscard && topDiscard !== 'any-target';
  })();

  if (discardBest.gain >= 4 || (discardCompletesMatch && discardBest.gain > 0) ||
      (topDiscard !== undefined && cardValue(topDiscard) < 0 && discardBest.gain > 0)) {
    takeFromDiscard();
    const card = S.held.card;
    placeHeld(p, discardBest.idx);
    S.message = `${p.name} took the ${CARD_TYPES[card].name} from the discard pile.`;
    save();
    render();
    setTimeout(endTurn, AI_DELAY);
    return;
  }

  // Otherwise draw from the deck.
  const drawn = drawFromDeck();
  const drawBest = bestPlacement(p, drawn);

  if (drawBest.gain >= 2 || (cardValue(drawn) <= 2 && drawBest.gain > 0)) {
    placeHeld(p, drawBest.idx);
    S.message = `${p.name} drew and kept the ${CARD_TYPES[drawn].name}.`;
    save();
    render();
    setTimeout(endTurn, AI_DELAY);
    return;
  }

  // Discard the draw, then flip a face-down card (or skip at 7 face-up when
  // this AI is losing on the visible score).
  discardHeld();
  const faceDown = p.grid.map((s, i) => (s.faceUp ? -1 : i)).filter(i => i >= 0);

  if (faceDown.length === 1 && S.endedBy === null) {
    // Flipping the last card ends the round. Only do it when winning.
    const myScore = scoreGrid(p.grid.map(s => s.faceUp ? s : { card: 'five', faceUp: true })).total;
    const rivals = S.players.filter(q => q !== p)
      .map(q => q.grid.reduce((t, s) => t + (s.faceUp ? cardValue(s.card) : 5), 0));
    if (myScore > Math.min(...rivals)) {
      S.message = `${p.name} drew, discarded, and skipped flipping.`;
      save();
      render();
      setTimeout(endTurn, AI_DELAY);
      return;
    }
  }

  // Prefer flipping a card whose column partner could use a match later:
  // just pick randomly among face-down slots.
  const flipIdx = faceDown[Math.floor(Math.random() * faceDown.length)];
  p.grid[flipIdx].faceUp = true;
  S.message = `${p.name} drew, discarded the ${CARD_TYPES[drawn].name}, and flipped a card.`;
  save();
  render();
  setTimeout(endTurn, AI_DELAY);
}

/* ---------- Rendering ---------- */

const app = document.getElementById('app');

function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function cardHTML(id, opts = {}) {
  const t = CARD_TYPES[id];
  const cls = ['card'];
  if (t.special) cls.push(`sp-${id}`, 'sparkle');
  if (opts.clickable) cls.push('clickable');
  if (opts.matched) cls.push('matched');
  const data = opts.data ? ` ${opts.data}` : '';
  let middle;
  if (t.balls) {
    const balls = Array.from({ length: t.balls }, () =>
      `<span class="ball" style="background:${t.ballColor}"></span>`).join('');
    middle = `<div class="cname">${esc(t.name)}</div><div class="balls">${balls}</div>`;
  } else if (t.icon) {
    middle = `<div class="cicon">${t.icon}</div><div class="cname">${esc(t.name)}</div>`;
  } else {
    middle = `<div class="cname">${esc(t.name)}</div><div class="cvalue">${t.value}</div>`;
  }
  const corner = t.value > 0 ? `+${t.value}` : `${t.value}`;
  return `<div class="${cls.join(' ')}"${data}>
    <span class="corner">${corner}</span>${middle}<span class="corner br">${corner}</span>
  </div>`;
}

function backHTML(opts = {}) {
  const cls = ['card', 'back'];
  if (opts.clickable) cls.push('clickable');
  const data = opts.data ? ` ${opts.data}` : '';
  return `<div class="${cls.join(' ')}"${data}><div class="back-logo">PLAY<br>TEN</div></div>`;
}

function matchedSlots(grid) {
  const m = new Set();
  for (let c = 0; c < 4; c++) {
    const a = grid[c], b = grid[c + 4];
    if (a.faceUp && b.faceUp && a.card === b.card) { m.add(c); m.add(c + 4); }
  }
  return m;
}

function gridHTML(p, pIdx, opts = {}) {
  const matched = matchedSlots(p.grid);
  const cells = p.grid.map((s, i) => {
    const clickable = opts.clickableSlot && opts.clickableSlot(s, i);
    const data = clickable ? `data-slot="${i}" data-player="${pIdx}"` : '';
    return s.faceUp
      ? cardHTML(s.card, { clickable, matched: matched.has(i), data })
      : backHTML({ clickable, data });
  });
  return `<div class="grid ${opts.mini ? 'mini' : ''}">${cells.join('')}</div>`;
}

function knownScoreLabel(p) {
  const pts = p.grid.reduce((t, s) => t + (s.faceUp ? cardValue(s.card) : 0), 0);
  const total = p.holeScores.reduce((a, b) => a + b, 0);
  return `showing ${pts} · total ${total}`;
}

function render() {
  if (!S) S = freshMenuState();
  switch (S.screen) {
    case 'menu': return renderMenu();
    case 'claude': return renderClaude();
    case 'dealerPick': return renderDealerPick();
    case 'game': return renderGame();
    case 'scoreboard': return renderScoreboard();
  }
}

function renderMenu() {
  const hasSave = !!loadSave();
  app.innerHTML = `
    <div class="menu-screen">
      <div class="game-logo">PLAY TEN</div>
      <div class="game-tagline">The Card Game of Golf… plus TEN!</div>
      <div class="menu-buttons">
        ${hasSave ? `<button class="menu-btn continue" data-act="continue">▶ Continue Game</button>` : ''}
        <button class="menu-btn" data-act="new" data-n="2">2 Players</button>
        <button class="menu-btn" data-act="new" data-n="3">3 Players</button>
        <button class="menu-btn" data-act="new" data-n="4">4 Players</button>
        <button class="menu-btn" data-act="new" data-n="5">5 Players</button>
        <button class="menu-btn claude" data-act="claude">Claude</button>
      </div>
      <div class="menu-note">10 holes · lowest score wins · you vs the computer</div>
    </div>`;
}

function renderClaude() {
  app.innerHTML = `
    <div class="claude-screen">
      <div class="claude-box">
        <h2>👋 Hi, I'm Claude!</h2>
        <p>I helped Dad build this game from the designer's rules.
        Every card, every bonus, and every sneaky strategy in here
        came from the Lead Game Designer. Nice work, designer! 🏌️</p>
        <p style="margin-top:12px">Tip: even the worst card is great if you can match it in a column!</p>
      </div>
      <button class="menu-btn" data-act="menu">PLAY TEN</button>
    </div>`;
}

function renderDealerPick() {
  const draws = S.dealerDraws.map(d => `
    <div class="dealer-draw">
      <div class="who">${esc(S.players[d.idx].name)}</div>
      ${cardHTML(d.card)}
    </div>`).join('');
  const dealer = S.players[S.dealerIdx];
  const first = S.players[(S.dealerIdx + 1) % S.players.length];
  app.innerHTML = `
    <div class="dealer-screen">
      <h2>Who Deals? Everyone touches the deck…</h2>
      <div class="dealer-draws">${draws}</div>
      <div class="dealer-result">
        Lowest card: <b>${esc(dealer.name)}</b> deals!<br>
        The player after the dealer goes first — that's <b>${esc(first.name)}</b>.
      </div>
      <button class="menu-btn" data-act="deal">Deal Hole 1 ⛳</button>
    </div>`;
}

function renderGame() {
  const you = S.players[0];
  const isYourTurn = S.currentPlayer === 0 && S.phase !== 'initFlip';
  const initFlip = S.phase === 'initFlip';

  // Which of your cards are clickable right now?
  let clickableSlot = null;
  if (initFlip) {
    clickableSlot = s => !s.faceUp;
  } else if (isYourTurn && (S.phase === 'holdingDeck' || S.phase === 'holdingDiscard')) {
    clickableSlot = () => true;
  } else if (isYourTurn && S.phase === 'mustFlip') {
    clickableSlot = s => !s.faceUp;
  }

  const opponents = S.players.slice(1).map((p, k) => {
    const idx = k + 1;
    return `<div class="opp ${S.currentPlayer === idx && !initFlip ? 'active' : ''}">
      <div class="opp-name">${esc(p.name)} <span class="score">· ${knownScoreLabel(p)}</span></div>
      ${gridHTML(p, idx, { mini: true })}
    </div>`;
  }).join('');

  const deckClickable = isYourTurn && S.phase === 'awaitDraw';
  const discardTop = S.discard[S.discard.length - 1];
  const discardTakeable = isYourTurn && S.phase === 'awaitDraw' && discardTop !== undefined;
  const discardDroppable = isYourTurn && S.phase === 'holdingDeck';

  const heldHTML = S.held && S.currentPlayer === 0
    ? `<div class="held-area"><div class="held-label">YOUR DRAWN CARD</div>${cardHTML(S.held.card)}</div>`
    : '';

  const buttons = [];
  if (isYourTurn && S.phase === 'mustFlip' && faceUpCount(you) >= 7) {
    buttons.push(`<button class="act-btn skip" data-act="skipFlip">Skip (don't flip)</button>`);
  }
  if (isYourTurn && S.phase === 'awaitDraw' && faceUpCount(you) >= 7 && S.endedBy === null) {
    buttons.push(`<button class="act-btn endgame" data-act="endGame">End Game (ends the round!)</button>`);
  }

  app.innerHTML = `
    <div class="topbar">
      <span class="hole">⛳ Hole ${S.hole} of ${TOTAL_HOLES}</span>
      <span>Deck: ${S.deck.length}</span>
      <button class="quit" data-act="quitToMenu">Menu</button>
    </div>
    <div class="opponents">${opponents}</div>
    <div class="table-center">
      <div class="pile">
        <div class="pile-label">DECK</div>
        ${backHTML({ clickable: deckClickable, data: 'data-pile="deck"' })}
        <div class="count">${S.deck.length} cards</div>
      </div>
      ${heldHTML}
      <div class="pile">
        <div class="pile-label">DISCARD</div>
        ${discardTop !== undefined
          ? cardHTML(discardTop, { clickable: discardTakeable || discardDroppable, data: 'data-pile="discard"' })
          : '<div class="card" style="opacity:.25"></div>'}
        <div class="count">${discardDroppable ? 'tap to discard your draw' : discardTakeable ? 'tap to take it' : '&nbsp;'}</div>
      </div>
    </div>
    <div class="message-bar ${isYourTurn || initFlip ? 'attention' : ''}">${esc(S.message || '')}</div>
    <div class="you-area ${isYourTurn || initFlip ? 'active' : ''}">
      <div class="you-header">You <span class="score">· ${knownScoreLabel(you)}</span></div>
      ${gridHTML(you, 0, { clickableSlot })}
      <div class="action-buttons">${buttons.join('')}</div>
    </div>`;
}

function renderScoreboard() {
  const totals = S.players.map(p => p.holeScores.reduce((a, b) => a + b, 0));
  const best = Math.min(...totals);
  const holeRows = [];
  const holesPlayed = S.players[0].holeScores.length;

  let header = '<tr><th>Hole</th>';
  for (const p of S.players) header += `<th>${esc(p.name)}</th>`;
  header += '</tr>';
  for (let h = 0; h < holesPlayed; h++) {
    let row = `<tr><td>${h + 1}</td>`;
    for (const p of S.players) row += `<td>${p.holeScores[h]}</td>`;
    holeRows.push(row + '</tr>');
  }
  let totalRow = '<tr class="total-row"><td>Total</td>';
  S.players.forEach((p, i) => {
    totalRow += `<td class="${totals[i] === best ? 'best' : ''}">${totals[i]}</td>`;
  });
  totalRow += '</tr>';

  const breakdown = (S.lastHoleResults || []).map(r => `
    <h3>${esc(r.name)} — ${r.total} points</h3>
    <ul>${r.lines.map(l =>
      `<li>${esc(l.text)}: <span class="${l.bonus ? 'bonus' : ''}">${l.pts > 0 ? '+' : ''}${l.pts}</span></li>`).join('')}
    </ul>`).join('');

  let banner = '';
  let button;
  if (S.gameDone) {
    const winners = S.players.filter((_, i) => totals[i] === best).map(p => p.name);
    banner = `<div class="winner-banner">🏆 ${esc(winners.join(' & '))} win${winners.length === 1 && winners[0] !== 'You' ? 's' : ''} the game! 🏆</div>`;
    button = `<button class="menu-btn" data-act="quitToMenuClear">Back to Main Menu</button>`;
  } else {
    button = `<button class="menu-btn" data-act="nextHole">Start Hole ${S.hole + 1} ⛳</button>`;
  }

  app.innerHTML = `
    <div class="score-screen">
      <h2>Hole ${S.hole} Complete!</h2>
      ${banner}
      <table class="score-table">${header}${holeRows.join('')}${totalRow}</table>
      <div class="breakdown"><h3 style="font-size:17px">This hole's scoring:</h3>${breakdown}</div>
      ${button}
    </div>`;
}

/* ---------- Event wiring (one delegated listener) ---------- */

app.addEventListener('click', e => {
  const el = e.target.closest('[data-act], [data-pile], [data-slot]');
  if (!el) return;

  const act = el.dataset.act;
  if (act === 'new') { newGame(parseInt(el.dataset.n, 10)); return; }
  if (act === 'continue') { continueGame(); return; }
  if (act === 'claude') { S = { screen: 'claude' }; render(); return; }
  if (act === 'menu') { S = freshMenuState(); render(); return; }
  if (act === 'deal') { startHole(); return; }
  if (act === 'nextHole') { nextHole(); return; }
  if (act === 'quitToMenu') { clearTimeout(aiTimer); save(); S = freshMenuState(); render(); return; }
  if (act === 'quitToMenuClear') { clearSave(); S = freshMenuState(); render(); return; }
  if (act === 'skipFlip') { if (S.phase === 'mustFlip' && S.currentPlayer === 0) humanSkipFlip(); return; }
  if (act === 'endGame') { if (S.phase === 'awaitDraw' && S.currentPlayer === 0) humanEndGame(); return; }

  if (S.screen !== 'game') return;

  // Pile clicks (your turn only)
  if (el.dataset.pile && S.currentPlayer === 0) {
    if (el.dataset.pile === 'deck' && S.phase === 'awaitDraw') { humanDrawDeck(); return; }
    if (el.dataset.pile === 'discard') {
      if (S.phase === 'awaitDraw') { humanTakeDiscard(); return; }
      if (S.phase === 'holdingDeck') { humanDiscardDrawn(); return; }
    }
    return;
  }

  // Grid clicks — the commitment rule: what you touch is what happens.
  if (el.dataset.slot !== undefined && el.dataset.player === '0') {
    const i = parseInt(el.dataset.slot, 10);
    if (S.phase === 'initFlip') { humanFlipInit(i); return; }
    if (S.currentPlayer !== 0) return;
    if (S.phase === 'holdingDeck' || S.phase === 'holdingDiscard') { humanPlace(i); return; }
    if (S.phase === 'mustFlip') { humanFlip(i); return; }
  }
});

/* ---------- Boot ---------- */

render();
