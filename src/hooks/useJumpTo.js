import { useLocation, useNavigate } from "react-router-dom";

// Scroll to a section on the main page. Works from any route: if we're on a
// sub-page (project/guitar), navigate home first and let MainPage scroll.
export default function useJumpTo() {
  const navigate = useNavigate();
  const location = useLocation();

  return (e, id) => {
    e.preventDefault();
    if (location.pathname === "/") {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/", { state: { scrollTo: id } });
    }
  };
}
