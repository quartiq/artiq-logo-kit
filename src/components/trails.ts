import { radians, rotatePoint } from "../geometry.ts";
import { phase } from "../anim.ts";
import { point } from "../svg.ts";
import * as orbits from "./orbits.ts";

const lifetime = 2200; // Milliseconds of history.
const segments = 132; // Samples the trail at approximately 60 Hz.
const brightness = 0.7;

// Start on the ray pointing towards the crank.
const position = (orientation: number, start: number, time: number) => {
  const direction = radians(start - orientation);
  const initial = Math.atan2(
    orbits.rx * Math.sin(direction),
    orbits.ry * Math.cos(direction),
  );
  const angle = initial - 2 * Math.PI * phase(time);

  return rotatePoint(
    {
      x: orbits.rx * Math.cos(angle),
      y: orbits.ry * Math.sin(angle),
    },
    orientation,
  );
};

const extent = Math.max(orbits.rx, orbits.ry) + orbits.stroke / 2 + 1;
const region = `x="${-extent}" y="${-extent}"
  width="${2 * extent}" height="${2 * extent}"`;

// Ten equally spaced table entries map brightness 0 -> white
// and brightness >= 1/9 -> black: faint trails clear gradually,
// brighter trails clear completely.
const clearanceFilter = `
  <filter
    id="trail-clearance"
    filterUnits="userSpaceOnUse"
    ${region}
    color-interpolation-filters="sRGB"
  >
    <feComponentTransfer>
      ${["R", "G", "B"]
        .map(
          (channel) => `
            <feFunc${channel}
              type="table"
              tableValues="1 0 0 0 0 0 0 0 0 0"
            />
          `,
        )
        .join("")}
    </feComponentTransfer>
  </filter>
`;

export const frame = (time: number, start: number) => {
  const trails = orbits.rotations.map((orientation, index) => {
    const points = Array.from({ length: segments + 1 }, (_, sample) =>
      position(
        orientation,
        start,
        time - lifetime + (sample * lifetime) / segments,
      ),
    );

    // Paint opaque greys into a luminance mask, so overlapping
    // segments replace each other instead of accumulating opacity.
    const body = points
      .slice(1)
      .map((end, segment) => {
        // Sample each segment's midpoint; fade quadratically with age.
        const remaining = (segment + 0.5) / segments;
        const gray = 255 * brightness * remaining ** 2;

        return `
          <path
            d="M ${point(points[segment])} L ${point(end)}"
            stroke="rgb(${gray}, ${gray}, ${gray})"
          />
        `;
      })
      .join("");

    // A near-zero line with round caps forms a dot whose diameter
    // follows stroke-width, including when reused for clearance
    const head = points[segments];

    return `
      <g
        id="samples-${index}"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        ${body}
        <path
          d="M ${point(head)} h 0.000001"
          stroke="white"
        />
      </g>

      <mask
        id="trail-${index}"
        maskUnits="userSpaceOnUse"
        ${region}
        style="mask-type: luminance"
      >
        <rect ${region} fill="black" />
        <use
          href="#samples-${index}"
          stroke-width="${orbits.stroke}"
        />
      </mask>
    `;
  });

  return {
    defs:
      trails.join("") +
      clearanceFilter +
      orbits.crossingMasks(
        (orbit) => `
          <use
            href="#samples-${orbit}"
            stroke-width="${orbits.stroke + 2 * orbits.clearance}"
            filter="url(#trail-clearance)"
          />
        `,
      ),
    body: orbits.rotations
      .map(
        (_, index) => `
          <g mask="url(#weave-${index})">
            <rect
              ${region}
              fill="currentColor"
              mask="url(#trail-${index})"
            />
          </g>
        `,
      )
      .join(""),
    bounds: orbits.bounds,
  };
};
