/** A run of sauce: its left and right side, and where its round end stops. */
export type Drip = [left: number, right: number, end: number];

/** The outline of a sheet of sauce: straight on top, with round-ended runs of different lengths below. */
export const sauceShape = ({ from, to, level, drips }: { from: number; to: number; level: number; drips: Drip[] }) => {
  let x = to;
  let shape = `M${from} -200H${x}V${level}`;
  // Between two runs the edge arches up a little, as thick sauce does.
  const arch = (end: number) => {
    const y = level - Math.min(14, (x - end) / 2);
    shape += `C${x} ${y} ${end} ${y} ${end} ${level}`;
    x = end;
  };
  for (const [left, right, end] of [...drips].reverse()) {
    const radius = (right - left) / 2;
    arch(right);
    shape += `V${end - radius}A${radius} ${radius} 0 0 1 ${left} ${end - radius}V${level}`;
    x = left;
  }
  arch(from);
  return `${shape}Z`;
};
