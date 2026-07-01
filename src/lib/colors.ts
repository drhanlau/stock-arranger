// Golden-angle hue rotation: consecutive containers get maximally distinct hues.
export const containerColor = (index: number) =>
  `hsl(${Math.round((index * 137.5) % 360)}, 65%, 55%)`;
