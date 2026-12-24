import { type Point, radians, hexagon } from "./geometry.ts";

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

export const crank = ({
  length = 200,
  largeRadius = 36.2,
  smallRadius = 22.7,
  largeHole = 23,
  smallHole = 14.8,
  dotRadius = 9.3,
  clearance = 8,
} = {}) => {
  const heads = [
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

  return { heads, shaft, transitions, clearance };
};

export type Crank = ReturnType<typeof crank>;
