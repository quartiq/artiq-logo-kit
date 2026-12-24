import { enclose, type Bounds, type Point } from "./geometry.ts";

type Component = {
  defs: string;
  body: string;
  cutout?: string;
  bounds: (rotation?: number) => Bounds;
};

export const point = ({ x, y }: Point) => `${x} ${y}`;

export const polygonPath = (points: Point[]) =>
  `M ${points.map(point).join(" L ")} Z`;

export const circlePath = ({ x, y }: Point, radius: number) => `
  M ${x - radius} ${y}
  a ${radius} ${radius} 0 1 0 ${2 * radius} 0
  a ${radius} ${radius} 0 1 0 ${-2 * radius} 0
  Z
`;

export const mask = (
  id: string,
  { left, top, right, bottom }: Bounds,
  cutouts: string,
) => {
  const region = `x="${left}" y="${top}" width="${right - left}" height="${bottom - top}"`;

  return `
    <mask
      id="${id}"
      maskUnits="userSpaceOnUse"
      ${region}
      style="mask-type: luminance"
    >
      <rect ${region} fill="white" />
      ${cutouts}
    </mask>
  `;
};

export const rotate = (component: Component, angle: number): Component => {
  const wrap = (content: string) =>
    `<g transform="rotate(${angle})">${content}</g>`;

  return {
    ...component,
    body: wrap(component.body),
    cutout: component.cutout ? wrap(component.cutout) : undefined,
    bounds: (rotation = 0) => component.bounds(rotation + angle),
  };
};

export const compose = (components: [Component, ...Component[]]) => {
  const bounds = enclose(components.map((component) => component.bounds()));
  const margin = 1;
  const x = bounds.left - margin;
  const y = bounds.top - margin;
  const width = bounds.right - bounds.left + 2 * margin;
  const height = bounds.bottom - bounds.top + 2 * margin;
  const defs = components.map((component) => component.defs);
  const maskBounds = {
    left: x,
    top: y,
    right: x + width,
    bottom: y + height,
  };

  // Each foreground component clears the accumulated layers behind it.
  const body = components.reduce((background, component, index) => {
    if (background && component.cutout) {
      const id = `clearance-${index}`;
      defs.push(mask(id, maskBounds, component.cutout));
      background = `<g mask="url(#${id})">${background}</g>`;
    }

    return background + component.body;
  }, "");

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="${x} ${y} ${width} ${height}"
    >
      <defs>${defs.join("")}</defs>
      ${body}
    </svg>
  `;
};

// Colours are hexadecimal; matching palettes share the same CSS class.
export const paint = (
  component: Component,
  light: string,
  dark = light,
): Component => {
  const name = `paint-${light.slice(1)}-${dark.slice(1)}`;

  return {
    ...component,
    defs: `
      ${component.defs}
      <style>
        .${name} { color: ${light}; }
        @media (prefers-color-scheme: dark) {
          .${name} { color: ${dark}; }
        }
      </style>
    `,
    body: `<g class="${name}">${component.body}</g>`,
  };
};
