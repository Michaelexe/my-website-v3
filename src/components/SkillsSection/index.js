import React from "react";

import useMediaQuery from "../../hooks/useMediaQuery";
import "./styles.css";

import pythonSVG from "./assets/python.svg";
import javascriptSVG from "./assets/javascript.svg";
import cppSVG from "./assets/cpp.svg";
import javaSVG from "./assets/java.svg";
import reactSVG from "./assets/react.svg";
import nodejsSVG from "./assets/nodejs.svg";
import flaskSVG from "./assets/flask.svg";
import reduxSVG from "./assets/redux.svg";
import postgresqlSVG from "./assets/postgresql.svg";
import dartSVG from "./assets/dart.svg";
import githubSVG from "./assets/github.svg";
import amazonSVG from "./assets/amazon.svg";
import azureSVG from "./assets/azure.svg";
import djangoSVG from "./assets/django.svg";
import htmlSVG from "./assets/html.svg";
import cssSVG from "./assets/css.svg";
import typescriptSVG from "./assets/typescript.svg";

const SKILLS = {
  python: { icon: pythonSVG, label: "Python" },
  javascript: { icon: javascriptSVG, label: "JavaScript" },
  cpp: { icon: cppSVG, label: "C++" },
  java: { icon: javaSVG, label: "Java" },
  dart: { icon: dartSVG, label: "Dart" },
  typescript: { icon: typescriptSVG, label: "TypeScript" },
  redux: { icon: reduxSVG, label: "Redux" },
  flask: { icon: flaskSVG, label: "Flask" },
  nodejs: { icon: nodejsSVG, label: "Node.js" },
  postgresql: { icon: postgresqlSVG, label: "PostgreSQL" },
  react: { icon: reactSVG, label: "React" },
  amazon: { icon: amazonSVG, label: "AWS" },
  azure: { icon: azureSVG, label: "Azure" },
  github: { icon: githubSVG, label: "GitHub" },
  html: { icon: htmlSVG, label: "HTML" },
  css: { icon: cssSVG, label: "CSS" },
  django: { icon: djangoSVG, label: "Django" },
};

// Honeycomb rows per breakpoint (same layouts as before, just as data).
const LAYOUTS = {
  mobile: [
    ["python", "javascript", "cpp"],
    ["java", "dart"],
    ["typescript", "redux", "flask"],
    ["nodejs", "postgresql"],
    ["react", "amazon", "azure"],
    ["github", "html"],
  ],
  tablet: [
    ["python", "javascript", "cpp", "java"],
    ["dart", "typescript", "redux"],
    ["flask", "nodejs", "postgresql", "react"],
    ["amazon", "azure", "github"],
  ],
  desktop: [
    ["python", "javascript", "cpp", "java", "dart", "typescript"],
    ["redux", "flask", "nodejs", "postgresql", "react"],
    ["amazon", "azure", "github", "html", "css", "django"],
  ],
};

function SkillsSection() {
  const isMobile = useMediaQuery("(max-width: 499px)");
  const isTablet = useMediaQuery("(max-width: 999px)");
  const rows = isMobile
    ? LAYOUTS.mobile
    : isTablet
      ? LAYOUTS.tablet
      : LAYOUTS.desktop;

  return (
    <section className="skills">
      <div className="container">
        <h1 className="HTMLTags">{"<skills>"}</h1>
        <div className="honeycomb-grid">
          {rows.map((row, i) => (
            <div className="honeycomb-row" key={i}>
              {row.map((key) => (
                <div className="hexagon" key={key} title={SKILLS[key].label}>
                  <img
                    src={SKILLS[key].icon}
                    alt={SKILLS[key].label}
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
        <h1 className="HTMLTags" style={{ marginLeft: "auto" }}>
          {"</skills>"}
        </h1>
      </div>
    </section>
  );
}

export default SkillsSection;
