import { useLayoutEffect } from "react";

import playIntro from "./playIntro";

/** True from the first paint until the logo has landed in the menu bar. */
export const isLoadingScreenUp = () =>
  document.documentElement.classList.contains("loading");

/**
 * The loading screen itself is in public/index.html, so it shows before any of
 * this code has loaded. The script there also decides whether this visit gets
 * one. All that is left to do here is to play it into the site.
 */
function LoadingScreen() {
  useLayoutEffect(() => {
    if (!isLoadingScreenUp()) return undefined;
    return playIntro(document.getElementById("loading"));
  }, []);

  return null;
}

export default LoadingScreen;
