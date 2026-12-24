import { orbits } from "./src/orbits.ts";
import { orbitsSvg } from "./src/orbits-svg.ts";

process.stdout.write(orbitsSvg(orbits()));
