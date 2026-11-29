import React from "react";

import useJumpTo from "../../hooks/useJumpTo";
import "./styles.css";

const LINKS = [
  { id: "firstPage", label: "Intro" },
  { id: "secondPage", label: "Work" },
  { id: "thirdPage", label: "Projects" },
];

function JumpLinks() {
  const jumpTo = useJumpTo();
  return (
    <div className="jumpLinksDiv">
      <ol className="flex">
        {LINKS.map(({ id, label }) => (
          <li key={id}>
            <a href={`/#${id}`} onClick={(e) => jumpTo(e, id)}>
              {label}
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default JumpLinks;
