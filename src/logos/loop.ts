import { circleBounds, enclose } from "../geometry.ts";
import { rotation } from "../anim.ts";
import { compose, rotate, paint } from "../svg.ts";
import * as orbits from "../components/orbits.ts";
import * as trails from "../components/trails.ts";
import * as crank from "../components/crank.ts";
import { alpha } from "./artiq.ts";
import * as colors from "../colors.ts";

// Each head sweeps a circle around the origin.
const radius = Math.max(
  ...crank.heads.map(
    ({ centre, radius }) => Math.hypot(centre.x, centre.y) + radius,
  ),
);

const bounds = enclose([orbits.bounds(), circleBounds({ x: 0, y: 0 }, radius)]);

export const render = (time: number) =>
  compose(
    [
      paint(trails.frame(time, alpha), colors.muted[0]),
      paint(rotate(crank, alpha + rotation(time)), colors.ink[0]),
    ],
    bounds,
  );
