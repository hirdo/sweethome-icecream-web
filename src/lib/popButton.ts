/** Buttons with a thick edge below, like the letters in the hero. Pressing one pushes it down onto that edge. */
const BASE = "rounded-2xl font-bold transition-[transform,box-shadow,background-color] duration-100 active:translate-y-[5px] active:shadow-none motion-reduce:transition-none";

export const POP_PRIMARY = `${BASE} bg-sauce text-white shadow-[0_5px_0_theme(colors.sauce.dark)] hover:bg-orange-700`;
export const POP_OUTLINE = `${BASE} border-2 border-cocoa bg-white text-cocoa shadow-[0_5px_0_theme(colors.cocoa)] hover:bg-orange-100 hover:text-cocoa`;
