import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Only scroll to top if there's no hash (anchor link)
    if (!hash) {
      // "instant" isn't a valid ScrollBehavior value; use "auto" for immediate jump.
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      // Extra safety for browsers that ignore scrollTo options in some situations.
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [pathname, hash]);

  return null;
};
