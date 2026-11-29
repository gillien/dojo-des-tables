import { test } from "node:test";
import assert from "node:assert/strict";
import { BELTS, nextQuestion, isEarned, isUnlocked, currentBeltIndex } from "./game.js";

test("there are seven belts from white to black", () => {
  assert.deepEqual(
    BELTS.map((b) => b.id),
    ["blanche", "jaune", "orange", "verte", "bleue", "marron", "noire"]
  );
});

test("every belt produces questions with whole, non-negative answers", () => {
  for (const belt of BELTS) {
    for (let i = 0; i < 2000; i++) {
      const q = belt.generate(Math.random);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0, `${belt.id}: ${q.text} = ${q.answer}`);
      assert.ok(q.answer < 10000, `${belt.id}: ${q.text} answer too big for keypad`);
    }
  }
});

test("answers are mathematically correct", () => {
  const ops = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b };
  for (const belt of BELTS) {
    for (let i = 0; i < 500; i++) {
      const q = belt.generate(Math.random);
      const m = q.text.match(/^(\d+) ([+−×÷]) (\d+)$/);
      if (m) assert.equal(ops[m[2]](Number(m[1]), Number(m[3])), q.answer, q.text);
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
