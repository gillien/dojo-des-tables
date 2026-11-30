export const ROUND_SECONDS = 60;

const range = (min, max) => Array.from({ length: max - min + 1 }, (_, i) => min + i);

const multiplication = (a, b) => ({ text: `${a} × ${b}`, answer: a * b });

function uniqueByText(questions) {
  return [...new Map(questions.map((q) => [q.text, q])).values()];
}

const tableQuestions = (tables) =>
  uniqueByText(tables.flatMap((table) =>
    range(1, 10).flatMap((m) => [multiplication(table, m), multiplication(m, table)])
  ));

const exactDivisions = range(2, 10).flatMap((divisor) =>
  range(1, 10).map((quotient) => ({ text: `${divisor * quotient} ÷ ${divisor}`, answer: quotient }))
);

const divisionsWithRemainder = range(2, 9).flatMap((divisor) =>
  range(1, 10).flatMap((quotient) =>
    range(1, divisor - 1).map((remainder) => ({
      text: `${divisor * quotient + remainder} ÷ ${divisor}`,
      answer: quotient,
      remainder,
    }))
  )
);

const tablesBelt = (id, name, color, target, skill, tables) => ({
  id, name, color, target, skill,
  questions: tableQuestions(tables),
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
    questions: exactDivisions,
  },
  {
    id: "violette", name: "Violette", color: "#7B2FBE", target: 6,
    skill: "Divisions avec reste : 7 ÷ 3",
    questions: divisionsWithRemainder,
  },
  {
    id: "marron", name: "Marron", color: "#7B4A26", target: 10,
    skill: "Divisions avec reste, plus vite",
    questions: divisionsWithRemainder,
  },
  tablesBelt("noire", "Noire", "#151515", 20, "Tables de 1 à 12", range(1, 12)),
];

function shuffledQuestions(belt, previous, rng = Math.random) {
  const deck = [...belt.questions];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (deck.length > 1 && deck.at(-1).text === previous?.text) [deck[0], deck[deck.length - 1]] = [deck.at(-1), deck[0]];
  return deck;
}

export function drawQuestion(belt, deck, previous, rng = Math.random) {
  if (deck.length === 0) deck.push(...shuffledQuestions(belt, previous, rng));
  return deck.pop();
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
