import React, { useLayoutEffect, useRef, useState } from "react";

import "./styles.css";
import workJson from "./work.json";
import useMediaQuery from "../../hooks/useMediaQuery";

const TABS = [
  { id: "rbc", label: "RBC" },
  { id: "ta", label: "Ontario Tech" },
  { id: "ao", label: "Academic Oasis" },
  { id: "free", label: "Freelancer" },
  { id: "locaro", label: "Locaro" },
  { id: "qzense", label: "Qzense Labs" },
];

function WorkSection() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = moved down/right
  const [indicator, setIndicator] = useState(null);
  const isWide = useMediaQuery("(min-width: 1001px)");
  const listRef = useRef(null);
  const tabRefs = useRef([]);

  const job = workJson[TABS[current].id];

  const select = (index, focus = false) => {
    if (index === current) return;
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
    if (focus) tabRefs.current[index]?.focus();
  };

  // Measure the active tab so the indicator + highlight can slide to it.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;

    const measure = () => {
      const tab = tabRefs.current[current];
      if (!tab) return;
      setIndicator({
        x: tab.offsetLeft,
        y: tab.offsetTop,
        w: tab.offsetWidth,
        h: tab.offsetHeight,
      });
      // horizontal layout: keep the active tab visible without scrolling the page
      if (!isWide) {
        const left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
        list.scrollTo({ left, behavior: "smooth" });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [current, isWide]);

  const onKeyDown = (e) => {
    const prevKey = isWide ? "ArrowUp" : "ArrowLeft";
    const nextKey = isWide ? "ArrowDown" : "ArrowRight";
    let next = null;
    if (e.key === nextKey) next = (current + 1) % TABS.length;
    else if (e.key === prevKey) next = (current - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next === null) return;
    e.preventDefault();
    select(next, true);
  };

  const indicatorStyle = indicator && {
    transform: isWide
      ? `translateY(${indicator.y}px)`
      : `translateX(${indicator.x}px)`,
    [isWide ? "height" : "width"]: isWide ? indicator.h : indicator.w,
  };
  const highlightStyle = indicator && {
    transform: `translate(${indicator.x}px, ${indicator.y}px)`,
    width: indicator.w,
    height: indicator.h,
  };

  return (
    <section id="secondPage" className="flex">
      <div className="work-container flex flexColumn">
        <h1 className="HTMLTags">{"<work>"}</h1>
        <div className="flex work-container__main">
          <div
            className={`work-tabs ${isWide ? "vertical" : "horizontal"}`}
            role="tablist"
            aria-orientation={isWide ? "vertical" : "horizontal"}
            aria-label="Work experience"
            ref={listRef}
            onKeyDown={onKeyDown}
          >
            {indicator && (
              <>
                <span className="work-tabs__highlight" style={highlightStyle} />
                <span className="work-tabs__indicator" style={indicatorStyle} />
              </>
            )}
            {TABS.map((tab, i) => (
              <button
                key={tab.id}
                ref={(el) => (tabRefs.current[i] = el)}
                type="button"
                role="tab"
                id={`work-tab-${tab.id}`}
                aria-selected={i === current}
                aria-controls="work-panel"
                tabIndex={i === current ? 0 : -1}
                className={`work-tabs__tab ${i === current ? "active" : ""}`}
                onClick={() => select(i)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            className="work-container__content"
            role="tabpanel"
            id="work-panel"
            aria-labelledby={`work-tab-${TABS[current].id}`}
            tabIndex={0}
          >
            {/* re-keyed per tab so the enter animation replays */}
            <div
              key={TABS[current].id}
              className="work-panel"
              style={{ "--dir": direction }}
            >
              <h1 className="work-panel__item" style={{ "--i": 0 }}>
                {job.position}
              </h1>
              <p className="work-panel__item" style={{ "--i": 1 }}>
                {job.start_date} - {job.end_date}
              </p>
              <ul>
                {job.description.map((point, i) => (
                  <li
                    key={point}
                    className="work-panel__item"
                    style={{ "--i": i + 2 }}
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <h1 className="HTMLTags" style={{ marginLeft: "auto" }}>
          {"</work>"}
        </h1>
      </div>
    </section>
  );
}

export default WorkSection;
