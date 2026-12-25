import { useNavigate } from "react-router-dom";

// Which entries in this tab's history are the home page, by position.
const homeEntries = [];

const position = () => window.history.state?.idx ?? 0;

/** Called on every route change, so useGoHome knows where home is. */
export function recordPage(pathname) {
  homeEntries[position()] = pathname === "/";
}

// Go back to the last visit to the home page, however many pages were opened
// since. Stepping back (rather than opening "/" again) lets AnimatedRoutes
// restore the scroll position. If home was never visited, just open it.
export default function useGoHome() {
  const navigate = useNavigate();

  return () => {
    const current = position();
    const home = homeEntries.lastIndexOf(true, current - 1);
    if (current > 0 && home >= 0) navigate(home - current);
    else navigate("/");
  };
}
