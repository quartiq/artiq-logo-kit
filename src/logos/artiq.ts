import { compose, rotate } from "../svg.ts";
import * as orbits from "../components/orbits.ts";
import * as crank from "../components/crank.ts";

export const render = (rotation = 50) =>
  compose([orbits, rotate(crank, rotation)]);
