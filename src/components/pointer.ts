import { enclose, rotatePoint } from "../geometry.ts";
import { polygonPath } from "../svg.ts";

// Adapted from:
// https://commons.wikimedia.org/wiki/File:Mouse-cursor-hand-pointer.svg
// Marked public domain on the source page.
//
// # = hand, + = clearance, v = lower-half clearance, . = empty.
// Adjusted thumb-corner clearance preserves the neighbouring orbits.
const rows = [
  ".....++..........",
  "....+##+.........",
  "....+##+.........",
  "....+##+.........",
  "....+##+.........",
  "....+##+++.......",
  "....+##+##+++....",
  "....+##+##+##++..",
  "....+##+##+##+#+.",
  "++v.+##+##+##+##+",
  "+##++########+##+",
  ".###+###########+",
  ".+##############+",
  "..+#############+",
  "..+#############+",
  "...+############+",
  "...+###########+.",
  "....+##########+.",
  "....+##########+.",
  ".....+########+..",
  ".....+########+..",
  ".....++++++++++..",
];

const pixelSize = 9;
const anchor = { x: 6, y: 2 }; // Fingertip centre.

const pixels = rows
  .flatMap((row, y) =>
    Array.from(row, (kind, x) => {
      const top = y + (kind === "v" ? 0.5 : 0);

      const points = [
        { x, y: top },
        { x: x + 1, y: top },
        { x: x + 1, y: y + 1 },
        { x, y: y + 1 },
      ].map(({ x, y }) => ({
        x: (x - anchor.x) * pixelSize,
        y: (y - anchor.y) * pixelSize,
      }));

      return { kind, points, path: polygonPath(points) };
    }),
  )
  .filter(({ kind }) => kind !== ".");

const ink = pixels.filter(({ kind }) => kind === "#");

export const defs = `
  <path
    id="pointer-shape"
    d="${ink.map(({ path }) => path).join("")}"
  />
  <path
    id="pointer-clearance"
    d="${pixels.map(({ path }) => path).join("")}"
  />
`;

export const body = `<use href="#pointer-shape" fill="currentColor" />`;
export const cutout = `<use href="#pointer-clearance" fill="black" />`;

export const bounds = (rotation = 0) =>
  enclose(
    ink.flatMap(({ points }) =>
      points.map((point) => {
        const { x, y } = rotatePoint(point, rotation);
        return { left: x, top: y, right: x, bottom: y };
      }),
    ),
  );
