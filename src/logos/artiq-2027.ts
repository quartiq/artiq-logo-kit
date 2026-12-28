import { compose, paint, rotate } from "../svg.ts";
import * as orbits from "../components/orbits.ts";
import * as crank from "../components/crank.ts";
import { alpha } from "./artiq.ts";
import * as colors from "../colors.ts";

export const render = (rotation = alpha) =>
  compose([
    paint(orbits.simplified, ...colors.muted),
    paint(rotate(crank.simplified, rotation), ...colors.ink),
  ]);
