import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** How far down each visited page was, by the key that the router gives to every entry in the history. */
const positions = new Map<string, number>();

/** Opens a new page at its top, and returns to the old place on Back and Forward. The browser alone scrolls too early for that. */
const ScrollPosition = () => {
  const { key } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    // After a reload there is no saved place, and the browser restores it by itself.
    const place = navigationType === "POP" ? positions.get(key) : 0;
    if (place !== undefined) window.scrollTo(0, place);

    const save = () => {
      // On Back the browser changes the history before the page changes. Do not mix up the two places.
      if ((window.history.state?.key ?? "default") === key) positions.set(key, window.scrollY);
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [key, navigationType]);

  return null;
};

export default ScrollPosition;

