const radians = (degrees: number) => (degrees * Math.PI) / 180;

// Orbit indices: 0 = vertical, 1 = rising, 2 = falling.
// Each pair has four crossings, ordered around their common centre.
const weave = [
  { pair: [0, 1], over: [0, 0, 1, 1] },
  { pair: [0, 2], over: [0, 2, 0, 0] },
  { pair: [1, 2], over: [2, 2, 1, 2] },
];

export const orbits = ({
  rx = 59.3,
  ry = 146.2,
  stroke = 14.5,
  clearance = 11,
} = {}) => {
  const rotations = [0, 60, 120];

  const crossings = weave.flatMap(({ pair, over }) => {
    const [a, b] = pair;
    const bisector = (rotations[a] + rotations[b]) / 2;

    return over.map((upper, index) => {
      const angle = radians(bisector + index * 90);
      const local = angle - radians(rotations[a]);

      // Distance from the centre to the ellipse along this ray.
      const radius =
        1 / Math.hypot(Math.cos(local) / rx, Math.sin(local) / ry);

      return {
        x: radius * Math.cos(angle),
        y: radius * Math.sin(angle),
        over: upper,
        under: upper === a ? b : a,
      };
    });
  });

  return { rx, ry, stroke, clearance, rotations, crossings };
};

export type Orbits = ReturnType<typeof orbits>;
