import type { Point } from "./geometry.ts";
import type { Crank } from "./crank.ts";

export const crankSvg = ({ heads, transitions, clearance }: Crank) => {
  const [large, small] = heads;
  const [left, right] = transitions;

  const point = ({ x, y }: Point, side = 1) =>
    `${x} ${side * y}`;

  // Upper edge, small head, mirrored lower edge, large head.
  const outline = `
    M ${point(left.join)}
    C ${point(left.controls[0])}
      ${point(left.controls[1])} ${point(left.edge)}
    L ${point(right.edge)}
    C ${point(right.controls[1])}
      ${point(right.controls[0])} ${point(right.join)}
    A ${small.radius} ${small.radius} 0 1 1 ${point(right.join, -1)}
    C ${point(right.controls[0], -1)}
      ${point(right.controls[1], -1)} ${point(right.edge, -1)}
    L ${point(left.edge, -1)}
    C ${point(left.controls[1], -1)}
      ${point(left.controls[0], -1)} ${point(left.join, -1)}
    A ${large.radius} ${large.radius} 0 1 1 ${point(left.join)}
    Z
  `;

  const holes = heads
    .map(({ hole }) => `M ${hole.map((p) => point(p)).join(" L ")} Z`)
    .join("");

  const dots = heads
    .map(
      ({ centre: { x, y }, dotRadius: r }) => `
        M ${x - r} ${y}
        a ${r} ${r} 0 1 0 ${2 * r} 0
        a ${r} ${r} 0 1 0 ${-2 * r} 0
        Z
      `,
    )
    .join("");

  const padding = clearance + 1;
  const x = large.centre.x - large.radius - padding;
  const y = -Math.max(large.radius, small.radius) - padding;
  const width = small.centre.x + small.radius + padding - x;
  const height = -2 * y;
  const bounds = `x="${x}" y="${y}" width="${width}" height="${height}"`;

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="${x} ${y} ${width} ${height}"
    >
      <defs>
        <path
          id="crank-shape"
          fill-rule="evenodd"
          d="${outline}${holes}${dots}"
        />
        <mask
          id="crank-clearance"
          maskUnits="userSpaceOnUse"
          ${bounds}
          style="mask-type: luminance"
        >
          <rect ${bounds} fill="white" />
          <use
            href="#crank-shape"
            fill="black"
            stroke="black"
            stroke-width="${2 * clearance}"
            stroke-linejoin="round"
          />
        </mask>
      </defs>

      <use href="#crank-shape" fill="currentColor" />
    </svg>
  `;
};
