import { crank } from "./src/crank.ts";
import { crankSvg } from "./src/crank-svg.ts";

process.stdout.write(crankSvg(crank()));
