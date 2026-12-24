import { compose, paint, rotate } from "../svg.ts";
import * as orbits from "../components/orbits.ts";
import * as nucleus from "../components/nucleus.ts";
import * as pointer from "../components/pointer.ts";

export const render = () =>
  compose([
    paint(orbits, "#666", "#aaa"),
    paint(nucleus, "#666", "#aaa"),
    paint(rotate(pointer, -10), "#581689", "#c4a0e8"),
  ]);
