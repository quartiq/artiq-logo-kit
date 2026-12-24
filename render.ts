import { mkdir, writeFile } from "node:fs/promises";
import { format } from "prettier";
import { render } from "./src/logos/artiq.ts";

const output = new URL("./dist/", import.meta.url);

await mkdir(output, { recursive: true });
await writeFile(
  new URL("artiq.svg", output),
  await format(render(), { parser: "html" }),
);
