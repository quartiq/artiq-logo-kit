export type Point = { x: number; y: number };

export type Bounds = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export const radians = (degrees: number) => (degrees * Math.PI) / 180;

export const hexagon = (
  centre: Point,
  radius: number,
  orientation = 0,
): Point[] =>
  Array.from({ length: 6 }, (_, index) => {
    const angle = orientation + (index * Math.PI) / 3;
    return {
      x: centre.x + radius * Math.cos(angle),
      y: centre.y + radius * Math.sin(angle),
    };
  });

export const enclose = (bounds: Bounds[]): Bounds => ({
  left: Math.min(...bounds.map(({ left }) => left)),
  top: Math.min(...bounds.map(({ top }) => top)),
  right: Math.max(...bounds.map(({ right }) => right)),
  bottom: Math.max(...bounds.map(({ bottom }) => bottom)),
});

export const rotatePoint = ({ x, y }: Point, rotation: number): Point => {
  const angle = radians(rotation);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return { x: x * cos - y * sin, y: x * sin + y * cos };
};

export const circleBounds = (
  centre: Point,
  radius: number,
  rotation = 0,
): Bounds => {
  const { x, y } = rotatePoint(centre, rotation);

  return {
    left: x - radius,
    top: y - radius,
    right: x + radius,
    bottom: y + radius,
  };
};

export const ellipseBounds = (
  rx: number,
  ry: number,
  stroke = 0,
  rotation = 0,
): Bounds => {
  const angle = radians(rotation);
  const x = Math.hypot(rx * Math.cos(angle), ry * Math.sin(angle)) + stroke / 2;
  const y = Math.hypot(rx * Math.sin(angle), ry * Math.cos(angle)) + stroke / 2;

  return { left: -x, top: -y, right: x, bottom: y };
};
