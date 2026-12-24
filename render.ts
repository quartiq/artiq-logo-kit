import { mkdir, writeFile } from "node:fs/promises";
import { format } from "prettier";
import * as artiq from "./src/logos/artiq.ts";
import * as artiqWeb from "./src/logos/artiq-web.ts";

const output = new URL("./dist/", import.meta.url);
const logos = { artiq, "artiq-web": artiqWeb };

await mkdir(output, { recursive: true });

await Promise.all(
  Object.entries(logos).map(async ([name, logo]) =>
    writeFile(
      new URL(`${name}.svg`, output),
      await format(logo.render(), { parser: "html" }),
    ),
  ),
);
