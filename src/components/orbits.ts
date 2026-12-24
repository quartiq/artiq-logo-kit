import { radians, enclose, ellipseBounds } from "../geometry.ts";
import { mask } from "../svg.ts";

export const rx = 59.3;
export const ry = 146.2;
export const stroke = 14.5;
export const clearance = 11;
export const rotations = [0, 60, 120];

// Orbit indices: 0 = vertical, 1 = rising, 2 = falling.
// Each pair has four crossings, ordered around their common centre.
const weave = [
  { pair: [0, 1], over: [0, 0, 1, 1] },
  { pair: [0, 2], over: [0, 2, 0, 0] },
  { pair: [1, 2], over: [2, 2, 1, 2] },
];

const crossings = weave.flatMap(({ pair, over }) => {
  const [a, b] = pair;
  const bisector = (rotations[a] + rotations[b]) / 2;

  return over.map((upper, index) => {
    const angle = radians(bisector + index * 90);
    const local = angle - radians(rotations[a]);

    // Distance from the centre to the ellipse along this ray.
    const radius = 1 / Math.hypot(Math.cos(local) / rx, Math.sin(local) / ry);

    return {
      x: radius * Math.cos(angle),
      y: radius * Math.sin(angle),
      over: upper,
      under: upper === a ? b : a,
    };
  });
});

const extent = Math.max(rx, ry) + stroke / 2 + 1;

// Restrict each cutout to its own crossing.
const crossingRadius = 32;

const ellipses = rotations
  .map(
    (rotation, index) => `
      <ellipse
        id="orbit-${index}"
        rx="${rx}" ry="${ry}"
        transform="rotate(${rotation})"
      />
    `,
  )
  .join("");

const clips = crossings
  .map(
    ({ x, y }, index) => `
      <clipPath id="crossing-${index}">
        <circle cx="${x}" cy="${y}" r="${crossingRadius}" />
      </clipPath>
    `,
  )
  .join("");

const maskBounds = {
  left: -extent,
  top: -extent,
  right: extent,
  bottom: extent,
};

export const crossingMasks = (cutout: (orbit: number) => string) =>
  clips +
  rotations
    .map((_, orbit) =>
      mask(
        `weave-${orbit}`,
        maskBounds,
        crossings
          .map(({ over, under }, index) =>
            under === orbit
              ? `
                <g clip-path="url(#crossing-${index})">
                  ${cutout(over)}
                </g>
              `
              : "",
          )
          .join(""),
      ),
    )
    .join("");

export const defs =
  ellipses +
  crossingMasks(
    (orbit) => `
      <use
        href="#orbit-${orbit}"
        fill="none"
        stroke="black"
        stroke-width="${stroke + 2 * clearance}"
      />
    `,
  );

export const body = rotations
  .map(
    (_, index) => `
      <use
        href="#orbit-${index}"
        mask="url(#weave-${index})"
        fill="none"
        stroke="currentColor"
        stroke-width="${stroke}"
      />
    `,
  )
  .join("");

export const bounds = (rotation = 0) =>
  enclose(
    rotations.map((orientation) =>
      ellipseBounds(rx, ry, stroke, orientation + rotation),
    ),
  );
