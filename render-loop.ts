#!/usr/bin/env node

import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { period } from "./src/anim.ts";
import { png } from "./src/png.ts";
import { render } from "./src/logos/loop.ts";

const { values } = parseArgs({
  options: {
    output: { type: "string", default: "dist" },
  },
});

const fps = 60;
const displaySize = 256;
const size = displaySize * 2; // Render at 2x display resolution
const count = Math.round((period * fps) / 1000);
const output = resolve(values.output);
const frames = await mkdtemp(join(tmpdir(), "artiq-loop-"));

try {
  await mkdir(output, { recursive: true });

  for (let frame = 0; frame < count; frame++) {
    const time = (frame * period) / count;
    const image = await png(render(time), size, size);

    if (frame === 0) {
      await writeFile(join(output, "artiq-loop.png"), image);
    }

    await writeFile(
      join(frames, `${String(frame).padStart(4, "0")}.png`),
      image,
    );

    if (frame % fps === 0) {
      console.log(`Rendered ${frame}/${count} frames`);
    }
  }

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-framerate",
      String(fps),
      "-i",
      join(frames, "%04d.png"),
      "-frames:v",
      String(count),
      "-an",
      "-c:v",
      "libvpx-vp9",
      "-pix_fmt",
      "yuva420p",
      "-b:v",
      "0",
      "-crf",
      "28",
      "-threads",
      "2",
      join(output, "artiq-loop.webm"),
    ],
    { stdio: "inherit" },
  );

  await writeFile(
    join(output, "preview.html"),
    `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>ARTIQ animation preview</title>
<style>
  body {
    margin: 0;
    min-height: 100vh;
    display: grid;
    place-items: center;
    background: white;
  }
</style>
<video src="artiq-loop.webm" autoplay muted loop playsinline
  width="${displaySize}" height="${displaySize}" aria-label="Animated ARTIQ logo">
</video>
</html>
`,
  );
} finally {
  await rm(frames, { recursive: true, force: true });
}
