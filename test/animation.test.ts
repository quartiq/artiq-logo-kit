import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { period } from "../src/anim.ts";
import { render } from "../src/logos/loop.ts";
import { png } from "../src/png.ts";

test("animation keeps a fixed canvas throughout the loop", () => {
  const boxes = Array.from({ length: 24 }, (_, index) => {
    const svg = render((index * period) / 24);
    const match = svg.match(/viewBox="([^"]+)"/);
    assert.ok(match);
    return match[1];
  });

  assert.equal(new Set(boxes).size, 1);
});

test("animation moves and returns to the same rendered frame", async () => {
  const pixels = async (time: number) =>
    sharp(await png(render(time), 256, 256))
      .raw()
      .toBuffer();

  const start = await pixels(0);
  const middle = await pixels(period / 2);
  const end = await pixels(period);

  assert.notDeepEqual(start, middle);
  assert.equal(start.length, end.length);

  // Allow one level of rasterization rounding.
  assert.ok(
    start.every((value, index) => Math.abs(value - end[index]) <= 1),
    "The loop endpoints should look identical",
  );
});
