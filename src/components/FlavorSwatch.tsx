import type { FlavorLook } from "@/lib/iceCream/flavors";
import { cn } from "@/lib/utils";

/** x %, y %, radius % of the bits in a flavour with chunks. */
const CHUNKS = [[22, 40, 5], [48, 20, 4], [74, 38, 6], [40, 58, 4], [66, 68, 5], [34, 82, 5], [84, 62, 3]];

/** A little scoop drawn with CSS in the flavour's own colours. */
const FlavorSwatch = ({ look, className }: { look: FlavorLook; className?: string }) => {
  const layers: string[] = [];
  if (look.chunks) layers.push(...CHUNKS.map(([x, y, r]) => `radial-gradient(circle at ${x}% ${y}%, ${look.chunks} 0 ${r}%, transparent ${r + 1.5}%)`));
  if (look.ripple) layers.push(`repeating-linear-gradient(155deg, transparent 0 24%, ${look.ripple} 28% 33%, transparent 37% 46%)`);
  if (look.specks) layers.push(`radial-gradient(circle, ${look.specks} 0 0.6px, transparent 1.1px) 0 0 / 6px 7px`);
  layers.push(`radial-gradient(circle at 34% 28%, color-mix(in srgb, ${look.cream} 45%, white), ${look.cream} 48%, color-mix(in srgb, ${look.cream} 78%, ${look.sauce}))`);
  return (
    <span
      aria-hidden
      className={cn("block rounded-full shrink-0", className)}
      style={{
        background: layers.join(", "),
        // The brown keeps near-white flavours such as coconut visible on a white page.
        boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${look.sauce} 35%, rgb(120 60 20 / 0.3))`,
      }}
    />
  );
};

export default FlavorSwatch;
