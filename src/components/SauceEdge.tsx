import { useId } from "react";
import { sauceShape, type Drip } from "@/lib/sauceShape";
import { cn } from "@/lib/utils";

const TILE = { width: 390, height: 96, level: 20 };
const DRIPS: Drip[] = [[18, 42, 62], [74, 92, 38], [124, 154, 88], [186, 206, 46], [236, 262, 74], [298, 314, 34], [340, 364, 54]];

// The runs of the neighbouring tiles are drawn too, so the edge continues from tile to tile without a seam.
const beside = (offset: number) => DRIPS.map(([left, right, end]): Drip => [left + offset, right + offset, end]);
const SHAPE = sauceShape({
  from: -TILE.width,
  to: 2 * TILE.width,
  level: TILE.level,
  drips: [...beside(-TILE.width), ...DRIPS, ...beside(TILE.width)],
});
const SHINE = DRIPS.map(([left, , end]) => `M${left + 6.5} ${TILE.level - 4}V${end - 16}`).join("");

interface SauceEdgeProps {
  color: string;
  /** Moves the runs sideways, so edges next to each other do not look the same. */
  shift?: number;
  /** 1 is for a whole section. Smaller things need smaller runs. */
  scale?: number;
  className?: string;
}

/** Sauce running down from the top of a section, as wide as the section. Place it in a `relative` box. */
const SauceEdge = ({ color, shift = 0, scale = 1, className }: SauceEdgeProps) => {
  const id = useId().replace(/:/g, "");
  return (
    // The solid part above lets the whole edge slide down a little without showing a gap.
    <span aria-hidden className={cn("pointer-events-none absolute inset-x-0 -top-10 block", className)} style={{ color }}>
      <span className="block h-10 bg-current" />
      <svg className="-mt-px block w-full" height={TILE.height * scale}>
        <defs>
          <pattern id={id} width={TILE.width} height={TILE.height} patternUnits="userSpaceOnUse" patternTransform={`translate(${shift}) scale(${scale})`}>
            <path d={SHAPE} fill="currentColor" />
            <path d={SHINE} stroke="#fff" strokeOpacity=".35" strokeWidth="3.5" strokeLinecap="round" />
          </pattern>
        </defs>
        <rect width="100%" height={TILE.height} fill={`url(#${id})`} />
      </svg>
    </span>
  );
};

export default SauceEdge;

