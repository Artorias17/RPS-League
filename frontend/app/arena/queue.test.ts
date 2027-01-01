// Run with: node --test app/arena/queue.test.ts
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { createMatchQueue, RESULT_HOLD_MS } from "./queue.ts";

function setup() {
  mock.timers.reset();
  mock.timers.enable({ apis: ["setTimeout"] });
  const shown: string[] = [];
  const landed: string[] = [];
  const queue = createMatchQueue<string>(
    {
      show: (match) => (shown.push(match), false),
      cut: () => {},
    },
    (match) => landed.push(match),
  );
  return { queue, shown, landed };
}

test("a match lands only at its result, and only once", () => {
  const { queue, landed } = setup();
  queue.arrive("a");
  assert.deepEqual(landed, []);
  queue.finish();
  queue.finish();
  assert.deepEqual(landed, ["a"]);
});

test("an arrival mid-fight cuts it, then starts after the hold", () => {
  const { queue, shown, landed } = setup();
  queue.arrive("a");
  queue.arrive("b");
  assert.deepEqual(landed, ["a"]);
  assert.equal(shown.length, 1);
  mock.timers.tick(RESULT_HOLD_MS);
  assert.deepEqual(shown, ["a", "b"]);
});

test("only the newest waiting match is fought; the rest land in order", () => {
  const { queue, shown, landed } = setup();
  ["a", "b", "c", "d"].forEach((name) => queue.arrive(name));
  assert.deepEqual(landed, ["a", "b", "c"]);
  mock.timers.tick(RESULT_HOLD_MS);
  queue.finish();
  assert.deepEqual(shown, ["a", "d"]);
  assert.deepEqual(landed, ["a", "b", "c", "d"]);
});
