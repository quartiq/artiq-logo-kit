import { compose, paint, rotate } from "../svg.ts";
import * as orbits from "../components/orbits.ts";
import * as nucleus from "../components/nucleus.ts";
import * as pointer from "../components/pointer.ts";
import * as colors from "../colors.ts";

export const render = () =>
  compose([
    paint(orbits, ...colors.muted),
    paint(nucleus, ...colors.muted),
    paint(rotate(pointer, -10), ...colors.accent),
  ]);
