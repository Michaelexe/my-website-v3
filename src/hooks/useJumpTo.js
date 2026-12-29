import { useLocation, useNavigate } from "react-router-dom";

// Scroll to a section on the main page. Works from any route: if we're on a
// sub-page (project/guitar), open home and let AnimatedRoutes start it there.
export default function useJumpTo() {
  const navigate = useNavigate();
  const location = useLocation();

  return (e, id) => {
    // let the browser open a new tab or window when asked to
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (location.pathname === "/") {
      // wait a frame: the phone menu holds the page still until it closes
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }),
      );
    } else {
      navigate("/", { state: { scrollTo: id } });
    }
  };
}
