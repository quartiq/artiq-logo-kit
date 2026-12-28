import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const directory = async (t: TestContext) => {
  const path = await mkdtemp(join(tmpdir(), "artiq-logo-test-"));
  t.after(() => rm(path, { recursive: true, force: true }));
  return path;
};

const run = (script: string, args: string[], cwd: string) =>
  spawnSync(
    process.execPath,
    [fileURLToPath(new URL(`../build/${script}.js`, import.meta.url)), ...args],
    { cwd, encoding: "utf8", timeout: 30_000 },
  );

for (const [logo, format] of [
  ["artiq", "svg"],
  ["artiq-2027", "svg"],
  ["artiq-web", "svg"],
  ["artiq", "png"],
  ["artiq-2027", "png"],
  ["artiq-web", "png"],
]) {
  test(`exports only ${logo}.${format} to the requested directory`, async (t) => {
    const cwd = await directory(t);
    const result = run(
      "render",
      [
        "--logo",
        logo,
        "--format",
        format,
        "--output",
        "assets",
        "--width",
        "80",
        "--height",
        "60",
      ],
      cwd,
    );

    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(await readdir(cwd), ["assets"]);
    assert.deepEqual(await readdir(join(cwd, "assets")), [`${logo}.${format}`]);

    if (format === "png") {
      const image = await sharp(join(cwd, "assets", `${logo}.png`)).metadata();
      assert.equal(image.width, 80);
      assert.equal(image.height, 60);
      assert.equal(image.hasAlpha, true);
    }
  });
}

test("defaults export all logos in both formats", async (t) => {
  const cwd = await directory(t);
  const result = run("render", ["--width", "32", "--height", "32"], cwd);

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual((await readdir(join(cwd, "dist"))).sort(), [
    "artiq-2027.png",
    "artiq-2027.svg",
    "artiq-web.png",
    "artiq-web.svg",
    "artiq.png",
    "artiq.svg",
  ]);
});

test("invalid selectors and dimensions fail without creating output", async (t) => {
  const cwd = await directory(t);
  const cases: [string, string[], RegExp][] = [
    ["render", ["--logo", "unknown"], /Logo must be/],
    ["render", ["--format", "unknown"], /Format must be/],
    ["render", ["--width", "0"], /positive integers/],
    ["render-loop", ["--width", "513"], /positive even integers/],
    ["render-loop", ["--height", "0"], /positive even integers/],
    ["render-loop", ["--width", "nope"], /positive even integers/],
  ];

  for (const [script, args, message] of cases) {
    const result = run(script, args, cwd);
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, message);
    assert.deepEqual(await readdir(cwd), []);
  }
});
