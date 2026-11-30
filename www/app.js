import {
  BELTS,
  ROUND_SECONDS,
  drawQuestion,
  checkAnswer,
  answerText,
  isEarned,
  isUnlocked,
  currentBeltIndex,
  recordScore,
  roundOutcome,
} from "./game.js";

const STORAGE_KEY = "dojo-des-tables.best";
const WRONG_PAUSE_MS = 450;
const HURRY_SECONDS = 10;

const $ = (id) => document.getElementById(id);

let best = loadBest();
let selectedIndex = currentBeltIndex(best);
let round = null;
let lastOutcome = null;

function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

function saveBest() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(best));
  } catch {
    // Progress is lost only if the WebView refuses storage; the game still plays.
  }
}

function beltSvg(color, width, { tails = true } = {}) {
  const stroke = `stroke="#2B2118" stroke-width="${tails ? 2.5 : 3.5}"`;
  return `<svg width="${width}" height="${Math.round((width * 50) / 120)}" viewBox="0 0 120 50" aria-hidden="true">
    <rect x="2" y="14" width="116" height="16" rx="4" fill="${color}" ${stroke}/>
    ${tails ? `<path d="M52 26 L34 48 L46 48 L58 30 Z M68 26 L86 48 L74 48 L62 30 Z" fill="${color}" ${stroke} stroke-linejoin="round"/>` : ""}
    <rect x="48" y="9" width="24" height="26" rx="5" fill="${color}" ${stroke}/>
  </svg>`;
}

const CHECK_ICON = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>`;
const LOCK_ICON = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6B5B4B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Verrouillée"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;

const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;

function show(screenId) {
  for (const screen of document.querySelectorAll(".screen")) {
    screen.hidden = screen.id !== screenId;
  }
  window.scrollTo(0, 0);
}

// Accueil

function renderHome() {
  const belt = BELTS[selectedIndex];
  const earned = isEarned(belt, best);
  $("featured-belt").innerHTML = beltSvg(belt.color, 96);
  $("featured-label").textContent = earned ? "Ceinture gagnée" : "Prochaine ceinture";
  $("featured-name").textContent = `Ceinture ${belt.name}`;
  $("featured-skill").textContent = belt.skill;
  $("featured-target").textContent = `${belt.target} en ${ROUND_SECONDS} s`;
  $("featured-record").textContent = `${best[belt.id] ?? 0} / ${belt.target}`;

  $("belt-list").innerHTML = BELTS.map((b, index) => {
    const unlocked = isUnlocked(index, best);
    const status = isEarned(b, best)
      ? `<span class="belt-row-status">${CHECK_ICON}Record ${best[b.id]}</span>`
      : unlocked
        ? `<span class="badge">En cours</span>`
        : LOCK_ICON;
    return `<li>
      <button type="button" class="belt-row${index === selectedIndex ? " selected" : ""}" data-index="${index}" ${unlocked ? "" : "disabled"}>
        ${beltSvg(b.color, 44, { tails: false })}
        <span class="belt-row-text">
          <span class="belt-row-name">${b.name}</span>
          <span class="belt-row-skill">${b.skill}</span>
        </span>
        ${status}
      </button>
    </li>`;
  }).join("");

  show("home");
}

$("belt-list").addEventListener("click", (event) => {
  const row = event.target.closest(".belt-row");
  if (!row || row.disabled) return;
  selectedIndex = Number(row.dataset.index);
  renderHome();
});

$("play-button").addEventListener("click", () => startRound(BELTS[selectedIndex]));

// Partie

function startRound(belt) {
  const deck = [];
  round = {
    belt,
    deck,
    question: drawQuestion(belt, deck, null),
    input: "",
    score: 0,
    missed: [],
    wrongOnce: false,
    paused: false,
    over: false,
    endsAt: Date.now() + ROUND_SECONDS * 1000,
    timer: setInterval(tick, 200),
  };
  $("play-belt").innerHTML = `${beltSvg(belt.color, 34, { tails: false })}Ceinture ${belt.name}`;
  $("score-target").textContent = `/ ${belt.target} bonnes réponses`;
  $("time-up").hidden = true;
  renderQuestion();
  renderScore();
  tick();
  show("play");
}

function secondsLeft() {
  return Math.max(0, Math.ceil((round.endsAt - Date.now()) / 1000));
}

function tick() {
  const left = secondsLeft();
  $("seconds").textContent = `${left} s`;
  $("bar-fill").style.width = `${(Math.max(0, round.endsAt - Date.now()) / (ROUND_SECONDS * 10))}%`;
  document.querySelector(".timer").classList.toggle("hurry", left <= HURRY_SECONDS);
  document.querySelector(".bar").setAttribute("aria-valuenow", left);
  if (left === 0) endRound();
}

function renderQuestion() {
  const { text } = round.question;
  $("question").textContent = text;
  $("question").classList.toggle("long", text.length > 7);
  renderInput();
}

function renderInput() {
  const { input, question } = round;
  const split = question.remainder !== undefined;
  const quotientLength = String(question.answer).length;
  const quotient = split ? input.slice(0, quotientLength) : input;
  const remainder = input.slice(quotientLength);

  $("answer-row").classList.toggle("split", split);
  $("remainder-label").hidden = !split;
  $("remainder").hidden = !split;
  fillBox($("answer"), quotient, quotient.length < quotientLength);
  fillBox($("remainder"), remainder, quotient.length === quotientLength);
}

function fillBox(box, value, active) {
  box.textContent = value || "?";
  box.classList.toggle("empty", value === "");
  box.classList.toggle("active", active);
}

function renderScore() {
  $("score").textContent = round.score;
}

function rememberMissed(skipped) {
  if (skipped || round.wrongOnce) round.missed.push({ ...round.question, skipped });
}

function goToNextQuestion() {
  round.question = drawQuestion(round.belt, round.deck, round.question);
  round.input = "";
  round.wrongOnce = false;
  renderQuestion();
}

function press(digit) {
  if (round.over || round.paused) return;
  round.input += digit;
  const result = checkAnswer(round.input, round.question);
  if (result === "correct") {
    round.score += 1;
    rememberMissed(false);
    renderScore();
    goToNextQuestion();
  } else if (result === "wrong") {
    showWrong();
  } else {
    renderInput();
  }
}

function showWrong() {
  round.wrongOnce = true;
  round.paused = true;
  renderInput();
  vibrate();
  const card = $("question-card");
  card.classList.remove("shake");
  void card.offsetWidth;
  card.classList.add("shake", "wrong");
  setTimeout(() => {
    card.classList.remove("wrong");
    if (!round || round.over) return;
    round.paused = false;
    round.input = "";
    renderInput();
  }, WRONG_PAUSE_MS);
}

function vibrate() {
  const haptics = window.Capacitor?.Plugins?.Haptics;
  if (haptics) haptics.vibrate({ duration: 200 });
  else navigator.vibrate?.(200);
}

function erase() {
  if (round.over || round.paused) return;
  round.input = round.input.slice(0, -1);
  renderInput();
}

function skip() {
  if (round.over || round.paused) return;
  rememberMissed(true);
  goToNextQuestion();
}

$("keypad").addEventListener("click", (event) => {
  const key = event.target.closest("button");
  if (!key || !round) return;
  if (key.dataset.digit) press(key.dataset.digit);
  else if (key.dataset.action === "erase") erase();
  else if (key.dataset.action === "skip") skip();
});

function stopRound() {
  clearInterval(round.timer);
  round.over = true;
}

function endRound() {
  stopRound();
  rememberMissed(false);
  lastOutcome = roundOutcome(round.belt, best, round.score);
  best = recordScore(best, round.belt.id, round.score);
  saveBest();
  $("time-up-score").textContent = plural(round.score, "bonne réponse");
  $("time-up").hidden = false;
}

$("quit-button").addEventListener("click", () => {
  stopRound();
  renderHome();
});

$("see-result-button").addEventListener("click", () => renderResult());

// Résultat

const solvedHtml = (question) => `${question.text} = <b>${answerText(question)}</b>`;

function renderResult() {
  const { belt, score, missed } = round;
  const outcome = lastOutcome;

  const card = document.querySelector(".result-card");
  card.classList.toggle("new-belt", outcome.newBelt);
  $("result-belt").innerHTML = beltSvg(belt.color, outcome.newBelt ? 200 : 150);

  if (outcome.newBelt) {
    $("result-title").textContent = "Nouvelle ceinture\u00A0!";
    $("result-message").textContent = `Tu as gagné la ceinture ${belt.name}`;
  } else if (outcome.won) {
    $("result-title").textContent = "Bravo\u00A0!";
    $("result-message").textContent = `Objectif atteint pour la ceinture ${belt.name}`;
  } else {
    $("result-title").textContent = "Presque\u00A0!";
    $("result-message").textContent = isEarned(belt, best)
      ? `Encore ${plural(outcome.missing, "bonne réponse")} pour atteindre l'objectif`
      : `Encore ${plural(outcome.missing, "bonne réponse")} pour gagner la ceinture ${belt.name}`;
  }

  $("result-chips").innerHTML = [
    outcome.newRecord
      ? `<span class="good">Nouveau record : ${outcome.record}</span>`
      : `<span>Ton record : ${outcome.record}</span>`,
    outcome.unlocked ? `<span>Ceinture ${outcome.unlocked.name} débloquée</span>` : "",
  ].join("");

  $("result-score").textContent = score;
  $("result-score").classList.toggle("missed", !outcome.won);
  $("result-target").textContent = `/ ${belt.target} bonnes réponses`;

  $("missed-list").innerHTML = missed.length
    ? missed.map((q) => `<li><span>${solvedHtml(q)}</span>${q.skipped ? '<span class="tag">passé</span>' : ""}</li>`).join("")
    : `<li class="none">Aucune erreur, bravo !</li>`;

  show("result");
}

$("replay-button").addEventListener("click", () => startRound(round.belt));

$("home-button").addEventListener("click", () => {
  selectedIndex = currentBeltIndex(best);
  renderHome();
});

renderHome();
