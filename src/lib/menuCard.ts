/** Shared by every card on the menu, so they all have the same shape and size. */
export const MENU_CARD = "flex flex-col overflow-hidden rounded-3xl";
export const MENU_CARD_PHOTO = "h-36 w-full sm:h-52";
export const MENU_CARD_BODY = "relative flex min-h-[230px] flex-1 flex-col overflow-hidden px-3 pb-4 pt-12 sm:px-5 sm:pb-5";
/** The sauce runs down a little further while the pointer is on the card, which needs the class `group/card`. */
export const MENU_CARD_SAUCE = "transition-transform duration-500 ease-out group-hover/card:translate-y-1.5 motion-reduce:transform-none";

