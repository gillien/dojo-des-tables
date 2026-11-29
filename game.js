export const ROUND_SECONDS = 60;

const randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
const pick = (rng, list) => list[Math.floor(rng() * list.length)];

const addition = (a, b) => ({ text: `${a} + ${b}`, answer: a + b });
const subtraction = (a, b) => ({ text: `${a} − ${b}`, answer: a - b });
const multiplication = (a, b) => ({ text: `${a} × ${b}`, answer: a * b });
const division = (divisor, quotient) => ({ text: `${divisor * quotient} ÷ ${divisor}`, answer: quotient });

const expertQuestions = [
  (rng) => multiplication(randInt(rng, 2, 99), pick(rng, [10, 100])),
  (rng) => { const n = randInt(rng, 11, 49); return { text: `Double de ${n}`, answer: 2 * n }; },
  (rng) => { const n = randInt(rng, 11, 49); return { text: `Moitié de ${2 * n}`, answer: n }; },
  (rng) => { const n = randInt(rng, 1, 19) * 5; return { text: `${n} + ? = 100`, answer: 100 - n }; },
  (rng) => multiplication(randInt(rng, 12, 25), randInt(rng, 2, 5)),
];

export const BELTS = [
  {
    id: "blanche", name: "Blanche", color: "#f4f4f4", ink: "#333",
    skill: "Additions jusqu'à 10 + 10", target: 15,
    generate: (rng) => addition(randInt(rng, 1, 10), randInt(rng, 1, 10)),
  },
  {
    id: "jaune", name: "Jaune", color: "#ffd60a", ink: "#333",
    skill: "Soustractions jusqu'à 20", target: 15,
    generate: (rng) => { const a = randInt(rng, 5, 20); return subtraction(a, randInt(rng, 1, a)); },
  },
  {
    id: "orange", name: "Orange", color: "#ff8c1a", ink: "#fff",
    skill: "Tables de 2, 3, 4 et 5", target: 15,
    generate: (rng) => multiplication(pick(rng, [2, 3, 4, 5]), randInt(rng, 2, 10)),
  },
  {
    id: "verte", name: "Verte", color: "#2bb24c", ink: "#fff",
    skill: "Tables de 6, 7, 8 et 9", target: 12,
    generate: (rng) => multiplication(pick(rng, [6, 7, 8, 9]), randInt(rng, 2, 10)),
  },
  {
    id: "bleue", name: "Bleue", color: "#1e6fd9", ink: "#fff",
    skill: "Additions et soustractions à 2 chiffres", target: 10,
    generate: (rng) => {
      if (rng() < 0.5) return addition(randInt(rng, 11, 69), randInt(rng, 11, 29));
      const a = randInt(rng, 30, 99);
      return subtraction(a, randInt(rng, 11, a - 10));
    },
  },
  {
    id: "marron", name: "Marron", color: "#7b4a26", ink: "#fff",
    skill: "Divisions des tables", target: 12,
    generate: (rng) => division(randInt(rng, 2, 9), randInt(rng, 2, 10)),
  },
  {
    id: "noire", name: "Noire", color: "#151515", ink: "#fff",
    skill: "Défi expert : ×10, ×100, doubles, moitiés, compléments à 100", target: 10,
    generate: (rng) => pick(rng, expertQuestions)(rng),
  },
];

export function nextQuestion(belt, previous, rng = Math.random) {
  let question;
  do question = belt.generate(rng);
  while (question.text === previous?.text);
  return question;
}

export const isEarned = (belt, best) => (best[belt.id] ?? 0) >= belt.target;

export const isUnlocked = (index, best) => index === 0 || isEarned(BELTS[index - 1], best);

export function currentBeltIndex(best) {
  const index = BELTS.findIndex((belt) => !isEarned(belt, best));
  return index === -1 ? BELTS.length - 1 : index;
}
