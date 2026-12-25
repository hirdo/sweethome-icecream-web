import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

/** Returns to the page before this one, at the place where it was left. Visitors who opened this page directly go to `fallback`. */
export const useGoBack = (fallback: string) => {
  const navigate = useNavigate();
  return useCallback(() => {
    // The router numbers the pages opened inside the app in `idx`, so going back never leaves the site.
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(fallback);
  }, [navigate, fallback]);
};

