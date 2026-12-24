import { mkdir, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { format } from "prettier";
import { png } from "./src/png.ts";
import * as artiq from "./src/logos/artiq.ts";
import * as artiqWeb from "./src/logos/artiq-web.ts";

const { values } = parseArgs({
  options: {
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

const output = new URL("./dist/", import.meta.url);
const logos = { artiq, "artiq-web": artiqWeb };

await mkdir(output, { recursive: true });

await Promise.all(
  Object.entries(logos).map(async ([name, logo]) => {
    const svg = logo.render();

    await Promise.all([
      writeFile(
        new URL(`${name}.svg`, output),
        await format(svg, { parser: "html" }),
      ),
      writeFile(new URL(`${name}.png`, output), await png(svg, width, height)),
    ]);
  }),
);
