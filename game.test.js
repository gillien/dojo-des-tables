import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BELTS,
  drawQuestion,
  checkAnswer,
  answerText,
  isEarned,
  isUnlocked,
  currentBeltIndex,
  recordScore,
  roundOutcome,
} from "./www/game.js";

const belt = (id) => BELTS.find((b) => b.id === id);

const sample = (id) => belt(id).questions;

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
  blanche: [2, 10],
  jaune: [2, 5, 10],
  orange: [2, 3, 5, 10],
  rose: [2, 3, 4, 5, 10],
  "vert-clair": [2, 3, 4, 5, 6, 10],
  "vert-fonce": [2, 3, 4, 5, 6, 7, 10],
  "bleu-clair": [2, 3, 4, 5, 6, 7, 8, 10],
  "bleu-fonce": [2, 3, 4, 5, 6, 7, 8, 9, 10],
};

for (const [id, tables] of Object.entries(TABLE_BELTS)) {
  test(`${id} belt only asks the tables ${tables.join(", ")}, from ×1 to ×10, both ways`, () => {
    const used = new Set();
    const texts = new Set();
    for (const q of sample(id)) {
      const [a, b] = factorsOf(q);
      assert.equal(a * b, q.answer, q.text);
      const table = [a, b].find((n) => tables.includes(n));
      assert.ok(table !== undefined, `${id}: ${q.text}`);
      const other = a === table ? b : a;
      assert.ok(other >= 1 && other <= 10, `${id}: ${q.text}`);
      [a, b].filter((n) => tables.includes(n)).forEach((n) => used.add(n));
      texts.add(q.text);
    }
    assert.deepEqual([...used].sort((x, y) => x - y), tables);
    assert.ok(texts.has("2 × 7") && texts.has("7 × 2"), id);
  });
}

test("black belt covers the tables from 1 to 12", () => {
  const used = new Set();
  for (const q of sample("noire")) {
    const [a, b] = factorsOf(q);
    assert.equal(a * b, q.answer, q.text);
    assert.ok(a >= 1 && a <= 12 && b >= 1 && b <= 12, q.text);
    assert.ok(Math.min(a, b) <= 10, q.text);
    used.add(a).add(b);
  }
  for (const table of [1, 11, 12]) assert.ok(used.has(table), `table ${table}`);
});

test("mauve belt asks exact divisions by 2 to 10", () => {
  for (const q of sample("mauve")) {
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
    for (const q of sample(id)) {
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
  assert.deepEqual(belt("violette").questions, belt("marron").questions);
});

test("every answer fits the keypad: whole, positive, at most 4 digits", () => {
  for (const b of BELTS) {
    for (const q of sample(b.id)) {
      assert.ok(Number.isInteger(q.answer) && q.answer > 0 && q.answer < 10000, `${b.id}: ${q.text}`);
    }
  }
});

test("every belt lists each calculation only once", () => {
  for (const b of BELTS) {
    const texts = b.questions.map((q) => q.text);
    assert.equal(new Set(texts).size, texts.length, b.id);
  }
});

test("drawQuestion asks every calculation once before repeating any", () => {
  for (const b of BELTS) {
    const deck = [];
    const seen = new Set();
    let previous = null;
    for (let i = 0; i < b.questions.length; i++) {
      previous = drawQuestion(b, deck, previous);
      assert.ok(!seen.has(previous.text), `${b.id}: ${previous.text} asked twice`);
      seen.add(previous.text);
    }
    assert.equal(seen.size, b.questions.length, b.id);
  }
});

test("drawQuestion reshuffles once everything was asked, never repeating the last one", () => {
  const b = belt("blanche");
  for (let run = 0; run < 200; run++) {
    const deck = [];
    let previous = null;
    for (let i = 0; i < b.questions.length; i++) previous = drawQuestion(b, deck, previous);
    const next = drawQuestion(b, deck, previous);
    assert.notEqual(next.text, previous.text);
  }
});

test("checkAnswer waits until enough digits are typed", () => {
  const q = { text: "7 × 8", answer: 56 };
  assert.equal(checkAnswer("", q), "pending");
  assert.equal(checkAnswer("5", q), "pending");
  assert.equal(checkAnswer("56", q), "correct");
  assert.equal(checkAnswer("57", q), "wrong");
  assert.equal(checkAnswer("9", { text: "2 × 4", answer: 8 }), "wrong");
  assert.equal(checkAnswer("10", { text: "10 × 10", answer: 100 }), "pending");
});

test("checkAnswer reads the quotient then the one-digit remainder", () => {
  const q = { text: "7 ÷ 3", answer: 2, remainder: 1 };
  assert.equal(checkAnswer("2", q), "pending");
  assert.equal(checkAnswer("21", q), "correct");
  assert.equal(checkAnswer("22", q), "wrong");
  const big = { text: "52 ÷ 5", answer: 10, remainder: 2 };
  assert.equal(checkAnswer("1", big), "pending");
  assert.equal(checkAnswer("10", big), "pending");
  assert.equal(checkAnswer("102", big), "correct");
});

test("checkAnswer rejects a wrong quotient before the remainder is typed", () => {
  assert.equal(checkAnswer("3", { text: "7 ÷ 3", answer: 2, remainder: 1 }), "wrong");
  assert.equal(checkAnswer("11", { text: "52 ÷ 5", answer: 10, remainder: 2 }), "wrong");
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

test("recordScore keeps the best score per belt without mutating", () => {
  const best = { blanche: 5 };
  assert.deepEqual(recordScore(best, "blanche", 3), { blanche: 5 });
  assert.deepEqual(recordScore(best, "blanche", 9), { blanche: 9 });
  assert.deepEqual(recordScore(best, "jaune", 2), { blanche: 5, jaune: 2 });
  assert.deepEqual(best, { blanche: 5 });
});

test("roundOutcome reports a new belt the first time the target is reached", () => {
  assert.deepEqual(roundOutcome(belt("blanche"), {}, 9), {
    won: true, newBelt: true, newRecord: true, missing: 0, record: 9, unlocked: belt("jaune"),
  });
});

test("roundOutcome on an already earned belt is a win without new belt", () => {
  assert.deepEqual(roundOutcome(belt("blanche"), { blanche: 12 }, 10), {
    won: true, newBelt: false, newRecord: false, missing: 0, record: 12, unlocked: null,
  });
});

test("roundOutcome on a miss tells how many answers were missing", () => {
  assert.deepEqual(roundOutcome(belt("rose"), { rose: 5 }, 7), {
    won: false, newBelt: false, newRecord: true, missing: 3, record: 7, unlocked: null,
  });
});

test("winning the black belt unlocks nothing more", () => {
  assert.equal(roundOutcome(belt("noire"), {}, 20).unlocked, null);
});
