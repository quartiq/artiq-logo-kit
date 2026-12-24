export const period = 2400;
const speedVariation = 0.9;

// One revolution per period, slowing near each cycle boundary.
export const phase = (time: number) => {
  const turns = time / period;
  return (
    turns - (speedVariation * Math.sin(2 * Math.PI * turns)) / (2 * Math.PI)
  );
};

export const rotation = (time: number) => -360 * phase(time);
