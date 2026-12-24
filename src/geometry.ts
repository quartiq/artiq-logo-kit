export type Point = { x: number; y: number };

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
