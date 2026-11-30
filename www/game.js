export const ROUND_SECONDS = 60;

const randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
const pick = (rng, list) => list[Math.floor(rng() * list.length)];
const range = (min, max) => Array.from({ length: max - min + 1 }, (_, i) => min + i);

const multiplication = (a, b) => ({ text: `${a} × ${b}`, answer: a * b });

function tableQuestion(rng, tables) {
  const table = pick(rng, tables);
  const multiplier = randInt(rng, 1, 10);
  return rng() < 0.5 ? multiplication(table, multiplier) : multiplication(multiplier, table);
}

function exactDivision(rng) {
  const divisor = randInt(rng, 2, 10);
  const quotient = randInt(rng, 1, 10);
  return { text: `${divisor * quotient} ÷ ${divisor}`, answer: quotient };
}

function divisionWithRemainder(rng) {
  const divisor = randInt(rng, 2, 9);
  const quotient = randInt(rng, 1, 10);
  const remainder = randInt(rng, 1, divisor - 1);
  return { text: `${divisor * quotient + remainder} ÷ ${divisor}`, answer: quotient, remainder };
}

const tablesBelt = (id, name, color, target, skill, tables) => ({
  id, name, color, target, skill,
  generate: (rng) => tableQuestion(rng, tables),
});

export const BELTS = [
  tablesBelt("blanche", "Blanche", "#F4F4F4", 8, "Tables de 2 et 10", [2, 10]),
  tablesBelt("jaune", "Jaune", "#FFD60A", 8, "Tables de 2, 5 et 10", [2, 5, 10]),
  tablesBelt("orange", "Orange", "#FF8C1A", 8, "Tables de 2, 3, 5 et 10", [2, 3, 5, 10]),
  tablesBelt("rose", "Rose", "#FF7EB6", 10, "Tables de 2, 3, 4, 5 et 10", [2, 3, 4, 5, 10]),
  tablesBelt("vert-clair", "Vert clair", "#7ED957", 12, "Tables de 2 à 6 et 10", [...range(2, 6), 10]),
  tablesBelt("vert-fonce", "Vert foncé", "#1E8A3C", 15, "Tables de 2 à 7 et 10", [...range(2, 7), 10]),
  tablesBelt("bleu-clair", "Bleu clair", "#5BC0F8", 18, "Tables de 2 à 8 et 10", [...range(2, 8), 10]),
  tablesBelt("bleu-fonce", "Bleu foncé", "#1F4FB8", 20, "Tables de 2 à 10", range(2, 10)),
  {
    id: "mauve", name: "Mauve", color: "#C9A0DC", target: 10,
    skill: "Divisions sans reste : 56 ÷ 7",
    generate: exactDivision,
  },
  {
    id: "violette", name: "Violette", color: "#7B2FBE", target: 6,
    skill: "Divisions avec reste : 7 ÷ 3",
    generate: divisionWithRemainder,
  },
  {
    id: "marron", name: "Marron", color: "#7B4A26", target: 10,
    skill: "Divisions avec reste, plus vite",
    generate: divisionWithRemainder,
  },
  tablesBelt("noire", "Noire", "#151515", 20, "Tables de 1 à 12", range(1, 12)),
];

export function nextQuestion(belt, previous, rng = Math.random) {
  let question;
  do question = belt.generate(rng);
  while (question.text === previous?.text);
  return question;
}

export function checkAnswer(input, question) {
  const quotient = String(question.answer);
  const expected = quotient + (question.remainder ?? "");
  if (input === expected) return "correct";
  if (input.length >= expected.length) return "wrong";
  if (input.length >= quotient.length && !input.startsWith(quotient)) return "wrong";
  return "pending";
}

export const answerText = ({ answer, remainder }) =>
  remainder === undefined ? String(answer) : `${answer} reste ${remainder}`;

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
