import {
  type Point,
  radians,
  hexagon,
  enclose,
  circleBounds,
} from "../geometry.ts";
import { point as svgPoint, polygonPath, circlePath } from "../svg.ts";

const length = 200;
const largeRadius = 36.2;
const smallRadius = 22.7;
const largeHole = 23;
const smallHole = 14.8;
const dotRadius = 9.3;
export const clearance = 8;

const transition = (
  { centre, radius }: { centre: Point; radius: number },
  edge: Point,
  towards: Point,
  angle: number,
  headHandle: number,
  shaftHandle: number,
) => {
  angle = radians(angle);

  const dx = towards.x - edge.x;
  const dy = towards.y - edge.y;
  const distance = Math.hypot(dx, dy);
  const direction = Math.sign(dx);

  const join = {
    x: centre.x + direction * radius * Math.cos(angle),
    y: centre.y - radius * Math.sin(angle),
  };

  return {
    join,
    controls: [
      {
        x: join.x + direction * headHandle * Math.sin(angle),
        y: join.y + headHandle * Math.cos(angle),
      },
      {
        x: edge.x - shaftHandle * (dx / distance),
        y: edge.y - shaftHandle * (dy / distance),
      },
    ],
    edge,
  };
};

export const heads = [
  { centre: { x: 0, y: 0 }, radius: largeRadius, hole: largeHole },
  { centre: { x: length, y: 0 }, radius: smallRadius, hole: smallHole },
].map(({ centre, radius, hole }) => ({
  centre,
  radius,
  hole: hexagon(centre, hole),
  dotRadius,
}));

// Upper shaft edge: 37 units wide at the large end, 28 at the small.
const shoulders = [
  {
    shaftInset: 61,
    shaftHalfWidth: 18.5,
    attachmentAngle: 42,
    headHandle: 6,
    shaftHandle: 20,
  },
  {
    shaftInset: 30,
    shaftHalfWidth: 14,
    attachmentAngle: 52,
    headHandle: 6,
    shaftHandle: 8,
  },
];

const shaft = shoulders.map(({ shaftInset, shaftHalfWidth }, index) => ({
  x: heads[index].centre.x + (index === 0 ? shaftInset : -shaftInset),
  y: -shaftHalfWidth,
}));

const transitions = shoulders.map(
  ({ attachmentAngle, headHandle, shaftHandle }, index) =>
    transition(
      heads[index],
      shaft[index],
      shaft[1 - index],
      attachmentAngle,
      headHandle,
      shaftHandle,
    ),
);

const [large, small] = heads;
const [left, right] = transitions;

const point = ({ x, y }: Point, side = 1) => svgPoint({ x, y: side * y });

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

const holes = heads.map(({ hole }) => polygonPath(hole)).join("");

const dots = heads
  .map(({ centre, dotRadius }) => circlePath(centre, dotRadius))
  .join("");

// The shaft stays within the convex hull of the two heads.
export const bounds = (rotation = 0) =>
  enclose(
    heads.map(({ centre, radius }) => circleBounds(centre, radius, rotation)),
  );

const create = (id: string, details: string) => ({
  defs: `
    <path
      id="${id}"
      fill-rule="evenodd"
      d="${outline}${details}"
    />
  `,
  body: `<use href="#${id}" fill="currentColor" />`,
  bounds,
  cutout: `
    <use
      href="#${id}"
      fill="black"
      stroke="black"
      stroke-width="${2 * clearance}"
      stroke-linejoin="round"
    />
  `,
});

export const { defs, body, cutout } = create("crank-shape", holes + dots);

export const simplified = create("crank-simplified", polygonPath(large.hole));
