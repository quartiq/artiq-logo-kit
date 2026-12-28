#!/usr/bin/env node

import { join, resolve } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { format } from "prettier";
import { png } from "./src/png.ts";
import * as artiq from "./src/logos/artiq.ts";
import * as artiq2027 from "./src/logos/artiq-2027.ts";
import * as artiqWeb from "./src/logos/artiq-web.ts";

const { values } = parseArgs({
  options: {
    logo: { type: "string", default: "all" },
    output: { type: "string", default: "dist" },
    format: { type: "string", default: "all" },
    width: { type: "string", default: "512" },
    height: { type: "string", default: "512" },
  },
});

const width = Number(values.width);
const height = Number(values.height);

if (
  ![width, height].every((value) => Number.isSafeInteger(value) && value > 0)
) {
  throw new Error("Width and height must be positive integers.");
}

const output = resolve(values.output);
const logos = { artiq, "artiq-2027": artiq2027, "artiq-web": artiqWeb };

const selected = Object.entries(logos).filter(
  ([name]) => values.logo === "all" || values.logo === name,
);

if (!selected.length) {
  throw new Error(`Logo must be ${Object.keys(logos).join(", ")}, or all.`);
}

if (!["svg", "png", "all"].includes(values.format)) {
  throw new Error("Format must be svg, png, or all.");
}

await mkdir(output, { recursive: true });

await Promise.all(
  selected.map(async ([name, logo]) => {
    const svg = logo.render();

    if (values.format === "svg" || values.format === "all") {
      await writeFile(
        join(output, `${name}.svg`),
        await format(svg, { parser: "html" }),
      );
    }

    if (values.format === "png" || values.format === "all") {
      await writeFile(
        join(output, `${name}.png`),
        await png(svg, width, height),
      );
    }
  }),
);
