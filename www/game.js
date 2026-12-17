export const ROUND_SECONDS = 60;

const range = (min, max) => Array.from({ length: max - min + 1 }, (_, i) => min + i);

const pick = (rng, list) => list[Math.floor(rng() * list.length)];
const numbersOf = (question) => question.text.match(/\d+/g);

const multiplication = (a, b) => ({ text: `${a} × ${b}`, answer: a * b });

// Relative weights of each kind of calculation when a belt adds a new table. Since two calculations
// in a row never share a number, the new table ends up in about 40% of a round.
const EASY_WEIGHT = 1 / 6;
const NEW_TABLE_WEIGHT = 0.5;
const WEIGHTS = { easy: EASY_WEIGHT, new: NEW_TABLE_WEIGHT, review: 1 - EASY_WEIGHT - NEW_TABLE_WEIGHT };

function tableCards(tables, newTables) {
  const facts = new Map();
  for (const table of tables) {
    for (const multiplier of range(1, 10)) {
      const [a, b] = [table, multiplier].sort((x, y) => x - y);
      if (a === 1 && !tables.includes(1)) continue;
      facts.set(`${a}×${b}`, [a, b]);
    }
  }
  const kindOf = (factors) => {
    if (factors.some((n) => n === 1 || n === 10)) return "easy";
    return factors.some((n) => newTables.includes(n)) ? "new" : "review";
  };
  const kinds = [...facts.values()].map(kindOf);
  const countOf = (kind) => kinds.filter((k) => k === kind).length;
  return [...facts.values()].map(([a, b], i) => ({
    variants: a === b ? [multiplication(a, b)] : [multiplication(a, b), multiplication(b, a)],
    weight: newTables.length ? WEIGHTS[kinds[i]] / countOf(kinds[i]) : 1,
  }));
}

const singleCard = (question) => ({ variants: [question], weight: 1 });

const exactDivisions = range(2, 10).flatMap((divisor) =>
  range(1, 10).map((quotient) => singleCard({ text: `${divisor * quotient} ÷ ${divisor}`, answer: quotient }))
);

const divisionsWithRemainder = range(2, 9).flatMap((divisor) =>
  range(1, 10).flatMap((quotient) =>
    range(1, divisor - 1).map((remainder) => singleCard({
      text: `${divisor * quotient + remainder} ÷ ${divisor}`,
      answer: quotient,
      remainder,
    }))
  )
);

const tablesBelt = (id, name, color, target, skill, tables, newTables = []) => ({
  id, name, color, target, skill,
  cards: tableCards(tables, newTables),
});

export const BELTS = [
  tablesBelt("blanche", "Blanche", "#F4F4F4", 8, "Tables de 2 et 10", [2, 10]),
  tablesBelt("jaune", "Jaune", "#FFD60A", 8, "Tables de 2, 5 et 10", [2, 5, 10], [5]),
  tablesBelt("orange", "Orange", "#FF8C1A", 8, "Tables de 2, 3, 5 et 10", [2, 3, 5, 10], [3]),
  tablesBelt("rose", "Rose", "#FF7EB6", 10, "Tables de 2, 3, 4, 5 et 10", [2, 3, 4, 5, 10], [4]),
  tablesBelt("vert-clair", "Vert clair", "#7ED957", 12, "Tables de 2 à 6 et 10", [...range(2, 6), 10], [6]),
  tablesBelt("vert-fonce", "Vert foncé", "#1E8A3C", 15, "Tables de 2 à 7 et 10", [...range(2, 7), 10], [7]),
  tablesBelt("bleu-clair", "Bleu clair", "#5BC0F8", 18, "Tables de 2 à 8 et 10", [...range(2, 8), 10], [8]),
  tablesBelt("bleu-fonce", "Bleu foncé", "#1F4FB8", 20, "Tables de 2 à 10", range(2, 10), [9]),
  {
    id: "mauve", name: "Mauve", color: "#C9A0DC", target: 10,
    skill: "Divisions sans reste : 56 ÷ 7",
    cards: exactDivisions,
  },
  {
    id: "violette", name: "Violette", color: "#7B2FBE", target: 6,
    skill: "Divisions avec reste : 7 ÷ 3",
    cards: divisionsWithRemainder,
  },
  {
    id: "marron", name: "Marron", color: "#7B4A26", target: 10,
    skill: "Divisions avec reste, plus vite",
    cards: divisionsWithRemainder,
  },
  tablesBelt("noire", "Noire", "#151515", 20, "Tables de 1 à 12", range(1, 12), [11, 12]),
];

// Heavier cards tend to come first (weighted random order), so a 60 s round mostly sees them.
function weightedShuffle(cards, rng) {
  return cards
    .map((card) => ({ card, key: rng() ** (1 / card.weight) }))
    .sort((x, y) => y.key - x.key)
    .map(({ card }) => card);
}

function sharesNumber(card, previous) {
  if (!previous) return false;
  const before = new Set(numbersOf(previous));
  return numbersOf(card.variants[0]).some((n) => before.has(n));
}

const isSameCalculation = (card, previous) => card.variants.some((v) => v.text === previous?.text);

export function drawQuestion(belt, deck, previous, rng = Math.random) {
  if (deck.length === 0) deck.push(...weightedShuffle(belt.cards, rng));
  let index = deck.findIndex((card) => !sharesNumber(card, previous));
  if (index === -1) index = deck.findIndex((card) => !isSameCalculation(card, previous));
  if (index === -1) index = 0;
  const [card] = deck.splice(index, 1);
  return pick(rng, card.variants);
}

const MAX_PRODUCT_DIGITS = 3;

const hasRemainder = (question) => question.remainder !== undefined;
const quotientLength = (question) => String(question.answer).length;

export function canType(input, question) {
  const max = hasRemainder(question) ? quotientLength(question) + 1 : MAX_PRODUCT_DIGITS;
  return input.length < max;
}

export function checkAnswer(input, question) {
  const needed = hasRemainder(question) ? quotientLength(question) + 1 : 1;
  if (input.length < needed) return "incomplete";
  return input === String(question.answer) + (question.remainder ?? "") ? "correct" : "wrong";
}

export const answerText = ({ answer, remainder }) =>
  remainder === undefined ? String(answer) : `${answer} reste ${remainder}`;

export const isEarned = (belt, best) => (best[belt.id] ?? 0) >= belt.target;

export const isUnlocked = (index, best) => index === 0 || isEarned(BELTS[index - 1], best);

export function currentBeltIndex(best) {
  const index = BELTS.findIndex((belt) => !isEarned(belt, best));
  return index === -1 ? BELTS.length - 1 : index;
}

// Only a round without any fault counts, both for the belt and for the record.
export function roundOutcome(belt, best, score, faults) {
  const previous = best[belt.id] ?? 0;
  const counted = faults === 0 ? score : 0;
  const won = counted >= belt.target;
  const newBelt = won && !isEarned(belt, best);
  return {
    won,
    newBelt,
    newRecord: counted > previous,
    missing: Math.max(belt.target - score, 0),
    record: Math.max(previous, counted),
    faults,
    unlocked: newBelt ? BELTS[BELTS.indexOf(belt) + 1] ?? null : null,
  };
}
