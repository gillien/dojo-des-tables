import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BELTS,
  nextQuestion,
  checkAnswer,
  isEarned,
  isUnlocked,
  currentBeltIndex,
  recordScore,
  roundOutcome,
} from "./www/game.js";

const belt = (id) => BELTS.find((b) => b.id === id);

function sample(id, count = 3000) {
  return Array.from({ length: count }, () => belt(id).generate(Math.random));
}

function factorsOf(question) {
  const m = question.text.match(/^(\d+) × (\d+)$/);
  assert.ok(m, `not a plain multiplication: ${question.text}`);
  return [Number(m[1]), Number(m[2])];
}

test("there are seven belts from white to black with the agreed targets", () => {
  assert.deepEqual(
    BELTS.map((b) => [b.id, b.target]),
    [
      ["blanche", 8],
      ["jaune", 8],
      ["orange", 10],
      ["verte", 15],
      ["bleue", 10],
      ["marron", 10],
      ["noire", 6],
    ]
  );
});

test("white belt only asks the tables of 2 and 10, in both directions", () => {
  const seen = new Set();
  for (const q of sample("blanche")) {
    const [a, b] = factorsOf(q);
    assert.ok([a, b].some((n) => n === 2 || n === 10), q.text);
    assert.ok(a >= 1 && a <= 10 && b >= 1 && b <= 10, q.text);
    assert.equal(a * b, q.answer);
    seen.add(q.text);
  }
  assert.ok(seen.has("2 × 7") && seen.has("7 × 2"));
  assert.ok(seen.has("10 × 1") && seen.has("1 × 10"));
});

test("yellow belt asks the tables of 2, 3, 4, 5 and 10", () => {
  const tables = new Set();
  for (const q of sample("jaune")) {
    const [a, b] = factorsOf(q);
    const table = [a, b].find((n) => [2, 3, 4, 5, 10].includes(n));
    assert.ok(table, q.text);
    assert.equal(a * b, q.answer);
    tables.add(table);
  }
  assert.deepEqual([...tables].sort((x, y) => x - y), [2, 3, 4, 5, 10]);
});

test("orange and green belts cover every table from 2 to 10", () => {
  for (const id of ["orange", "verte"]) {
    const products = new Set();
    for (const q of sample(id, 5000)) {
      const [a, b] = factorsOf(q);
      assert.ok(a >= 1 && a <= 10 && b >= 1 && b <= 10, q.text);
      assert.ok(Math.max(a, b) >= 2, q.text);
      assert.equal(a * b, q.answer);
      products.add(`${Math.min(a, b)}x${Math.max(a, b)}`);
    }
    assert.ok(products.has("7x8") && products.has("9x9") && products.has("6x7"), id);
  }
});

test("blue belt hides one factor and expects it as the answer", () => {
  const shapes = new Set();
  for (const q of sample("bleue")) {
    const left = q.text.match(/^(\d+) × \? = (\d+)$/);
    const right = q.text.match(/^\? × (\d+) = (\d+)$/);
    const m = left ?? right;
    assert.ok(m, q.text);
    assert.equal(Number(m[1]) * q.answer, Number(m[2]), q.text);
    assert.ok(q.answer >= 1 && q.answer <= 10, q.text);
    shapes.add(left ? "left" : "right");
  }
  assert.equal(shapes.size, 2);
});

test("brown belt mixes ×10, ×100 and tens times a digit", () => {
  const kinds = new Set();
  for (const q of sample("marron")) {
    const [a, b] = factorsOf(q);
    assert.equal(a * b, q.answer, q.text);
    if (b === 10) kinds.add("x10");
    else if (b === 100) kinds.add("x100");
    else {
      assert.equal(a % 10, 0, q.text);
      assert.ok(b >= 2 && b <= 9, q.text);
      kinds.add("tens");
    }
  }
  assert.deepEqual([...kinds].sort(), ["tens", "x10", "x100"]);
});

test("black belt multiplies a two-digit number by one digit", () => {
  for (const q of sample("noire")) {
    const [a, b] = factorsOf(q);
    assert.ok(a >= 12 && a <= 29 && b >= 2 && b <= 9, q.text);
    assert.equal(a * b, q.answer);
  }
});

test("every answer fits the keypad: whole, positive, at most 4 digits", () => {
  for (const b of BELTS) {
    for (const q of sample(b.id, 1000)) {
      assert.ok(Number.isInteger(q.answer) && q.answer > 0 && q.answer < 10000, `${b.id}: ${q.text}`);
    }
  }
});

test("nextQuestion never repeats the previous question", () => {
  let previous = null;
  for (let i = 0; i < 500; i++) {
    const q = nextQuestion(BELTS[0], previous);
    assert.notEqual(q.text, previous?.text);
    previous = q;
  }
});

test("checkAnswer waits until enough digits are typed", () => {
  assert.equal(checkAnswer("", 56), "pending");
  assert.equal(checkAnswer("5", 56), "pending");
  assert.equal(checkAnswer("56", 56), "correct");
  assert.equal(checkAnswer("57", 56), "wrong");
  assert.equal(checkAnswer("8", 8), "correct");
  assert.equal(checkAnswer("9", 8), "wrong");
  assert.equal(checkAnswer("10", 100), "pending");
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
  const white = belt("blanche");
  assert.deepEqual(roundOutcome(white, {}, 9), {
    won: true, newBelt: true, newRecord: true, missing: 0, record: 9, unlocked: belt("jaune"),
  });
});

test("roundOutcome on an already earned belt is a win without new belt", () => {
  const white = belt("blanche");
  assert.deepEqual(roundOutcome(white, { blanche: 12 }, 10), {
    won: true, newBelt: false, newRecord: false, missing: 0, record: 12, unlocked: null,
  });
});

test("roundOutcome on a miss tells how many answers were missing", () => {
  const orange = belt("orange");
  assert.deepEqual(roundOutcome(orange, { orange: 5 }, 7), {
    won: false, newBelt: false, newRecord: true, missing: 3, record: 7, unlocked: null,
  });
});

test("winning the black belt unlocks nothing more", () => {
  const black = belt("noire");
  assert.equal(roundOutcome(black, {}, 6).unlocked, null);
});
