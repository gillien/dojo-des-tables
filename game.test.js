import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BELTS,
  drawQuestion,
  checkAnswer,
  canType,
  answerText,
  isEarned,
  isUnlocked,
  currentBeltIndex,
  roundOutcome,
} from "./www/game.js";

const belt = (id) => BELTS.find((b) => b.id === id);

const questionsOf = (id) => belt(id).cards.flatMap((card) => card.variants);

function factorsOf(question) {
  const m = question.text.match(/^(\d+) × (\d+)$/);
  assert.ok(m, `not a plain multiplication: ${question.text}`);
  return [Number(m[1]), Number(m[2])];
}

function divisionOf(question) {
  const m = question.text.match(/^(\d+) ÷ (\d+)$/);
  assert.ok(m, `not a division: ${question.text}`);
  return [Number(m[1]), Number(m[2])];
}

const numbersOf = (question) => question.text.match(/\d+/g).map(Number);

const calculationKey = (question) =>
  question.text.includes("×") ? factorsOf(question).sort((a, b) => a - b).join("×") : question.text;

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function playRounds(id, { rounds = 500, length = belt(id).target } = {}) {
  const rng = seededRandom(42);
  return Array.from({ length: rounds }, () => {
    const deck = [];
    const asked = [];
    for (let i = 0; i < length; i++) asked.push(drawQuestion(belt(id), deck, asked.at(-1) ?? null, rng));
    return asked;
  });
}

function shareOf(id, predicate) {
  const asked = playRounds(id).flat();
  return asked.filter(predicate).length / asked.length;
}

test("there are twelve belts with the agreed targets, in order", () => {
  assert.deepEqual(
    BELTS.map((b) => [b.id, b.target]),
    [
      ["blanche", 8],
      ["jaune", 8],
      ["orange", 8],
      ["rose", 10],
      ["vert-clair", 12],
      ["vert-fonce", 15],
      ["bleu-clair", 18],
      ["bleu-fonce", 20],
      ["mauve", 10],
      ["violette", 6],
      ["marron", 10],
      ["noire", 20],
    ]
  );
});

const TABLE_BELTS = {
  blanche: { tables: [2, 10] },
  jaune: { tables: [2, 5, 10], newTable: 5 },
  orange: { tables: [2, 3, 5, 10], newTable: 3 },
  rose: { tables: [2, 3, 4, 5, 10], newTable: 4 },
  "vert-clair": { tables: [2, 3, 4, 5, 6, 10], newTable: 6 },
  "vert-fonce": { tables: [2, 3, 4, 5, 6, 7, 10], newTable: 7 },
  "bleu-clair": { tables: [2, 3, 4, 5, 6, 7, 8, 10], newTable: 8 },
  "bleu-fonce": { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], newTable: 9 },
};

for (const [id, { tables }] of Object.entries(TABLE_BELTS)) {
  test(`${id} belt asks the tables ${tables.join(", ")} from ×2 to ×10, both ways`, () => {
    const used = new Set();
    const texts = new Set();
    for (const q of questionsOf(id)) {
      const [a, b] = factorsOf(q);
      assert.equal(a * b, q.answer, q.text);
      const table = [a, b].find((n) => tables.includes(n));
      assert.ok(table !== undefined, `${id}: ${q.text}`);
      const other = a === table ? b : a;
      assert.ok(other >= 2 && other <= 10, `${id}: ${q.text}`);
      [a, b].filter((n) => tables.includes(n)).forEach((n) => used.add(n));
      texts.add(q.text);
    }
    assert.deepEqual([...used].sort((x, y) => x - y), tables);
    assert.ok(texts.has("2 × 7") && texts.has("7 × 2"), id);
  });
}

test("black belt covers the tables from 1 to 12", () => {
  const used = new Set();
  for (const q of questionsOf("noire")) {
    const [a, b] = factorsOf(q);
    assert.equal(a * b, q.answer, q.text);
    assert.ok(a >= 1 && a <= 12 && b >= 1 && b <= 12, q.text);
    assert.ok(Math.min(a, b) <= 10, q.text);
    used.add(a).add(b);
  }
  for (const table of [1, 11, 12]) assert.ok(used.has(table), `table ${table}`);
});

test("×1 is only asked on the black belt, whose rule includes the table of 1", () => {
  for (const b of BELTS.filter((b) => b.id !== "noire")) {
    for (const q of questionsOf(b.id).filter((q) => q.text.includes("×"))) {
      assert.ok(!factorsOf(q).includes(1), `${b.id}: ${q.text}`);
    }
  }
});

test("a calculation and its reverse are the same card", () => {
  for (const b of BELTS) {
    const keys = b.cards.map((card) => {
      const cardKeys = new Set(card.variants.map(calculationKey));
      assert.equal(cardKeys.size, 1, `${b.id}: ${card.variants.map((v) => v.text)}`);
      return [...cardKeys][0];
    });
    assert.equal(new Set(keys).size, keys.length, `${b.id} lists a calculation twice`);
  }
  const card = belt("blanche").cards.find((c) => c.variants.some((v) => v.text === "2 × 7"));
  assert.deepEqual(card.variants.map((v) => v.text).sort(), ["2 × 7", "7 × 2"]);
});

test("a round shows both directions of a calculation", () => {
  const texts = new Set(playRounds("jaune").flat().map((q) => q.text));
  assert.ok(texts.has("2 × 7") && texts.has("7 × 2"));
});

for (const [id, { newTable }] of Object.entries(TABLE_BELTS).filter(([, v]) => v.newTable)) {
  test(`${id} belt asks its new table ${newTable} in about 40% of a round`, () => {
    const share = shareOf(id, (q) => {
      const factors = factorsOf(q);
      return factors.includes(newTable) && !factors.includes(10);
    });
    assert.ok(share >= 0.3 && share <= 0.5, `${id}: ${Math.round(share * 100)}%`);
  });

  test(`${id} belt keeps ×10 to about one calculation in six`, () => {
    const share = shareOf(id, (q) => factorsOf(q).includes(10));
    assert.ok(share >= 0.08 && share <= 0.24, `${id}: ${Math.round(share * 100)}%`);
  });
}

test("black belt stresses its new tables 11 and 12 and keeps ×1 and ×10 rare", () => {
  const fresh = shareOf("noire", (q) => factorsOf(q).some((n) => n === 11 || n === 12));
  const easy = shareOf("noire", (q) => factorsOf(q).some((n) => n === 1 || n === 10));
  assert.ok(fresh >= 0.3 && fresh <= 0.5, `11 et 12: ${Math.round(fresh * 100)}%`);
  assert.ok(easy >= 0.08 && easy <= 0.24, `×1 et ×10: ${Math.round(easy * 100)}%`);
});

test("two calculations in a row never share a number, except on the white belt", () => {
  for (const b of BELTS.filter((b) => b.id !== "blanche")) {
    for (const round of playRounds(b.id, { rounds: 300 })) {
      for (let i = 1; i < round.length; i++) {
        const previous = new Set(numbersOf(round[i - 1]));
        assert.ok(
          !numbersOf(round[i]).some((n) => previous.has(n)),
          `${b.id}: ${round[i - 1].text} then ${round[i].text}`
        );
      }
    }
  }
});

test("mauve belt asks exact divisions by 2 to 10", () => {
  for (const q of questionsOf("mauve")) {
    const [dividend, divisor] = divisionOf(q);
    assert.ok(divisor >= 2 && divisor <= 10, q.text);
    assert.ok(q.answer >= 1 && q.answer <= 10, q.text);
    assert.equal(divisor * q.answer, dividend, q.text);
    assert.equal(q.remainder, undefined, q.text);
  }
});

for (const id of ["violette", "marron"]) {
  test(`${id} belt asks divisions by 2 to 9 that leave a remainder`, () => {
    const remainders = new Set();
    for (const q of questionsOf(id)) {
      const [dividend, divisor] = divisionOf(q);
      assert.ok(divisor >= 2 && divisor <= 9, q.text);
      assert.ok(q.answer >= 1 && q.answer <= 10, q.text);
      assert.ok(q.remainder >= 1 && q.remainder < divisor, q.text);
      assert.equal(divisor * q.answer + q.remainder, dividend, q.text);
      remainders.add(q.remainder);
    }
    assert.ok(remainders.has(1) && remainders.has(8));
  });
}

test("violet and brown belts only differ by their target", () => {
  assert.deepEqual(belt("violette").cards, belt("marron").cards);
});

test("every answer fits the keypad: whole, positive, at most 4 digits", () => {
  for (const b of BELTS) {
    for (const q of questionsOf(b.id)) {
      assert.ok(Number.isInteger(q.answer) && q.answer > 0 && q.answer < 10000, `${b.id}: ${q.text}`);
    }
  }
});

test("drawQuestion asks every calculation once before repeating any", () => {
  const rng = seededRandom(7);
  for (const b of BELTS) {
    const deck = [];
    const seen = new Set();
    let previous = null;
    for (let i = 0; i < b.cards.length; i++) {
      previous = drawQuestion(b, deck, previous, rng);
      const key = calculationKey(previous);
      assert.ok(!seen.has(key), `${b.id}: ${previous.text} asked twice`);
      seen.add(key);
    }
    assert.equal(seen.size, b.cards.length, b.id);
  }
});

test("drawQuestion reshuffles once everything was asked, never repeating the last one", () => {
  const rng = seededRandom(11);
  const b = belt("blanche");
  for (let run = 0; run < 200; run++) {
    const deck = [];
    let previous = null;
    for (let i = 0; i < b.cards.length; i++) previous = drawQuestion(b, deck, previous, rng);
    const next = drawQuestion(b, deck, previous, rng);
    assert.notEqual(calculationKey(next), calculationKey(previous));
  }
});

test("checkAnswer judges the submitted answer, whatever its length", () => {
  const q = { text: "7 × 8", answer: 56 };
  assert.equal(checkAnswer("", q), "incomplete");
  assert.equal(checkAnswer("5", q), "wrong");
  assert.equal(checkAnswer("56", q), "correct");
  assert.equal(checkAnswer("57", q), "wrong");
  assert.equal(checkAnswer("560", q), "wrong");
  assert.equal(checkAnswer("10", { text: "10 × 10", answer: 100 }), "wrong");
});

test("checkAnswer needs the remainder before judging a division with remainder", () => {
  const q = { text: "7 ÷ 3", answer: 2, remainder: 1 };
  assert.equal(checkAnswer("2", q), "incomplete");
  assert.equal(checkAnswer("3", q), "incomplete");
  assert.equal(checkAnswer("21", q), "correct");
  assert.equal(checkAnswer("22", q), "wrong");
  assert.equal(checkAnswer("31", q), "wrong");
  const big = { text: "52 ÷ 5", answer: 10, remainder: 2 };
  assert.equal(checkAnswer("10", big), "incomplete");
  assert.equal(checkAnswer("102", big), "correct");
  assert.equal(checkAnswer("112", big), "wrong");
});

test("canType allows three digits for a product", () => {
  const q = { text: "12 × 12", answer: 144 };
  assert.equal(canType("", q), true);
  assert.equal(canType("14", q), true);
  assert.equal(canType("144", q), false);
  assert.equal(canType("99", { text: "2 × 4", answer: 8 }), true);
});

test("canType stops after the one-digit remainder", () => {
  const big = { text: "52 ÷ 5", answer: 10, remainder: 2 };
  assert.equal(canType("10", big), true);
  assert.equal(canType("102", big), false);
});

test("answerText spells the remainder out", () => {
  assert.equal(answerText({ answer: 56 }), "56");
  assert.equal(answerText({ answer: 2, remainder: 1 }), "2 reste 1");
});

test("a belt is earned once the best score reaches its target", () => {
  const white = BELTS[0];
  assert.equal(isEarned(white, {}), false);
  assert.equal(isEarned(white, { blanche: white.target - 1 }), false);
  assert.equal(isEarned(white, { blanche: white.target }), true);
});

test("only the first belt and belts after an earned one are unlocked", () => {
  const best = { blanche: BELTS[0].target };
  assert.equal(isUnlocked(0, {}), true);
  assert.equal(isUnlocked(1, {}), false);
  assert.equal(isUnlocked(1, best), true);
  assert.equal(isUnlocked(2, best), false);
});

test("current belt is the first one not yet earned", () => {
  assert.equal(currentBeltIndex({}), 0);
  assert.equal(currentBeltIndex({ blanche: 99, jaune: 99 }), 2);
  const all = Object.fromEntries(BELTS.map((b) => [b.id, 99]));
  assert.equal(currentBeltIndex(all), BELTS.length - 1);
});

test("roundOutcome reports a new belt the first time the target is reached", () => {
  assert.deepEqual(roundOutcome(belt("blanche"), {}, 9, 0), {
    won: true, newBelt: true, newRecord: true, missing: 0, record: 9, faults: 0, unlocked: belt("jaune"),
  });
});

test("roundOutcome on an already earned belt is a win without new belt", () => {
  assert.deepEqual(roundOutcome(belt("blanche"), { blanche: 12 }, 10, 0), {
    won: true, newBelt: false, newRecord: false, missing: 0, record: 12, faults: 0, unlocked: null,
  });
});

test("roundOutcome on a miss tells how many answers were missing", () => {
  assert.deepEqual(roundOutcome(belt("rose"), { rose: 5 }, 7, 0), {
    won: false, newBelt: false, newRecord: true, missing: 3, record: 7, faults: 0, unlocked: null,
  });
});

test("a single fault loses the belt even when the target is reached", () => {
  assert.deepEqual(roundOutcome(belt("blanche"), {}, 12, 1), {
    won: false, newBelt: false, newRecord: false, missing: 0, record: 0, faults: 1, unlocked: null,
  });
});

test("a round with faults never beats the record", () => {
  const outcome = roundOutcome(belt("rose"), { rose: 5 }, 9, 2);
  assert.equal(outcome.newRecord, false);
  assert.equal(outcome.record, 5);
});

test("winning the black belt unlocks nothing more", () => {
  assert.equal(roundOutcome(belt("noire"), {}, 20, 0).unlocked, null);
});
