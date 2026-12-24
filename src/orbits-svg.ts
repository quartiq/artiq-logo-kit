import type { Orbits } from "./orbits.ts";

export const orbitsSvg = (data: Orbits) => {
  const { rx, ry, stroke, clearance, rotations, crossings } = data;
  const extent = Math.max(rx, ry) + stroke / 2 + 1;
  const bounds = `${-extent} ${-extent} ${2 * extent} ${2 * extent}`;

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

  const masks = rotations
    .map(
      (_, orbit) => `
        <mask
          id="weave-${orbit}"
          maskUnits="userSpaceOnUse"
          x="${-extent}" y="${-extent}"
          width="${2 * extent}" height="${2 * extent}"
          style="mask-type: luminance"
        >
          <rect
            x="${-extent}" y="${-extent}"
            width="${2 * extent}" height="${2 * extent}"
            fill="white"
          />
          ${crossings
            .map(({ over, under }, index) =>
              under === orbit
                ? `
                  <use
                    href="#orbit-${over}"
                    clip-path="url(#crossing-${index})"
                    fill="none"
                    stroke="black"
                    stroke-width="${stroke + 2 * clearance}"
                  />
                `
                : "",
            )
            .join("")}
        </mask>
      `,
    )
    .join("");

  const orbits = rotations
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

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${bounds}">
      <defs>${ellipses}${clips}${masks}</defs>
      ${orbits}
    </svg>
  `;
};
