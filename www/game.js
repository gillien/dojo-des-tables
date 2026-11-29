export const ROUND_SECONDS = 60;

const randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
const pick = (rng, list) => list[Math.floor(rng() * list.length)];

const multiplication = (a, b) => ({ text: `${a} × ${b}`, answer: a * b });

function tableQuestion(rng, tables) {
  const table = pick(rng, tables);
  const multiplier = randInt(rng, 1, 10);
  return rng() < 0.5 ? multiplication(table, multiplier) : multiplication(multiplier, table);
}

function missingFactorQuestion(rng) {
  const { text, answer } = tableQuestion(rng, ALL_TABLES);
  const [a, b] = text.split(" × ").map(Number);
  return rng() < 0.5
    ? { text: `${a} × ? = ${answer}`, answer: b }
    : { text: `? × ${b} = ${answer}`, answer: a };
}

const tensQuestions = [
  (rng) => multiplication(randInt(rng, 2, 99), 10),
  (rng) => multiplication(randInt(rng, 2, 9), 100),
  (rng) => multiplication(randInt(rng, 2, 9) * 10, randInt(rng, 2, 9)),
];

const ALL_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10];

export const BELTS = [
  {
    id: "blanche", name: "Blanche", color: "#F4F4F4", target: 8,
    skill: "Tables de 2 et 10",
    generate: (rng) => tableQuestion(rng, [2, 10]),
  },
  {
    id: "jaune", name: "Jaune", color: "#FFD60A", target: 8,
    skill: "Tables de 2, 3, 4, 5 et 10",
    generate: (rng) => tableQuestion(rng, [2, 3, 4, 5, 10]),
  },
  {
    id: "orange", name: "Orange", color: "#FF8C1A", target: 10,
    skill: "Toutes les tables, de 2 à 10",
    generate: (rng) => tableQuestion(rng, ALL_TABLES),
  },
  {
    id: "verte", name: "Verte", color: "#2BB24C", target: 15,
    skill: "Toutes les tables, plus vite",
    generate: (rng) => tableQuestion(rng, ALL_TABLES),
  },
  {
    id: "bleue", name: "Bleue", color: "#1E6FD9", target: 10,
    skill: "Multiplications à trou : 7 × ? = 56",
    generate: missingFactorQuestion,
  },
  {
    id: "marron", name: "Marron", color: "#7B4A26", target: 10,
    skill: "×10, ×100 et dizaines",
    generate: (rng) => pick(rng, tensQuestions)(rng),
  },
  {
    id: "noire", name: "Noire", color: "#151515", target: 6,
    skill: "2 chiffres × 1 chiffre",
    generate: (rng) => multiplication(randInt(rng, 12, 29), randInt(rng, 2, 9)),
  },
];

export function nextQuestion(belt, previous, rng = Math.random) {
  let question;
  do question = belt.generate(rng);
  while (question.text === previous?.text);
  return question;
}

export function checkAnswer(input, answer) {
  const expected = String(answer);
  if (input === expected) return "correct";
  return input.length >= expected.length ? "wrong" : "pending";
}

export const isEarned = (belt, best) => (best[belt.id] ?? 0) >= belt.target;

export const isUnlocked = (index, best) => index === 0 || isEarned(BELTS[index - 1], best);

export function currentBeltIndex(best) {
  const index = BELTS.findIndex((belt) => !isEarned(belt, best));
  return index === -1 ? BELTS.length - 1 : index;
}

export const recordScore = (best, beltId, score) => ({
  ...best,
  [beltId]: Math.max(best[beltId] ?? 0, score),
});

export function roundOutcome(belt, best, score) {
  const previous = best[belt.id] ?? 0;
  const won = score >= belt.target;
  const newBelt = won && !isEarned(belt, best);
  return {
    won,
    newBelt,
    newRecord: score > previous,
    missing: Math.max(belt.target - score, 0),
    record: Math.max(previous, score),
    unlocked: newBelt ? BELTS[BELTS.indexOf(belt) + 1] ?? null : null,
  };
}
