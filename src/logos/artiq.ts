import { compose, rotate } from "../svg.ts";
import * as orbits from "../components/orbits.ts";
import * as crank from "../components/crank.ts";

export const alpha = 50;

export const render = (rotation = alpha) =>
  compose([orbits, rotate(crank, rotation)]);
