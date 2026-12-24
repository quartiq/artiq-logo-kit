import { circleBounds } from "../geometry.ts";

const radius = 32;
const centre = { x: 0, y: 0 };

export const defs = "";
export const body = `<circle r="${radius}" fill="currentColor" />`;
export const bounds = () => circleBounds(centre, radius);
