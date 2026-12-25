import React, { useEffect, useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, FreeMode } from "swiper/modules";
import { NavLink, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import projects from "../../assets/projects.json";
import useMediaQuery from "../../hooks/useMediaQuery";
import BackButton from "../../components/BackButton";
import ProjectVideo from "./ProjectVideo";
import ScreenshotViewer from "./ScreenshotViewer";

import "./styles.css";
import "swiper/css";
import "swiper/css/free-mode";

// Snapping always lines up a slide's left edge, which would hide the far end of
// a screenshot wider than the gallery, so galleries with one scroll freely.
const updateSnapping = (swiper) => {
  swiper.params.freeMode.enabled = swiper.slidesSizesGrid.some(
    (width) => width > swiper.size * 1.05,
  );
};

function ProjectPage() {
  const { name } = useParams();
  const [currProject, setCurrProject] = useState();
  const [markdown, setMarkdown] = useState();
  const [headings, setHeadings] = useState([]);
  const [activeHeading, setActiveHeading] = useState("");
  const [openScreenshot, setOpenScreenshot] = useState(null);
  const swiperRef = useRef(null);
  const headingElementsRef = useRef({});
  const projectListRef = useRef(null);
  const tocDetailsRef = useRef(null);
  // tablets/phones: table of contents collapses into the article
  const compactToc = useMediaQuery("(max-width: 1199px)");
  // phones: the project list becomes a horizontal row of chips
  const isPhone = useMediaQuery("(max-width: 899px)");

  // keep the current project's chip in view (without scrolling the page)
  useEffect(() => {
    const list = projectListRef.current;
    if (!isPhone || !list) return;
    const active = list.querySelector("a.active");
    if (!active) return;
    const left =
      active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [name, isPhone]);

  const createHeadingRenderer =
    (Tag) =>
    ({ node, ...props }) => {
      const id = props.children
        .toString()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      return (
        <Tag
          id={id}
          ref={(element) => (headingElementsRef.current[id] = element)}
          {...props}
        >
          {props.children}
        </Tag>
      );
    };

  useEffect(() => {
    const project = projects.find((p) => p.name === name);
    setCurrProject(project);
    setActiveHeading("");
    setOpenScreenshot(null);

    if (project?.markdown) {
      import(`../../assets/markdown/${project.markdown}`)
        .then((res) => fetch(res.default))
        .then((res) => res.text())
        .then((text) => {
          setMarkdown(text);
          // Extract headings for TOC
          const headingRegex = /^#{1,6}\s+(.+)$/gm;
          const extractedHeadings = [];
          let match;
          while ((match = headingRegex.exec(text)) !== null) {
            const level = match[0].indexOf(" ");
            const title = match[1];
            const id = title
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "");
            extractedHeadings.push({ level, title, id });
          }
          setHeadings(extractedHeadings);
          if (extractedHeadings.length > 0) {
            setActiveHeading(extractedHeadings[0].id);
          }
        })
        .catch((err) => console.error("Error loading markdown:", err));
    } else {
      setMarkdown();
      setHeadings([]);
    }
  }, [name]);

  useEffect(() => {
    if (!headings || headings.length === 0) return undefined;

    const root = document.getElementById("root");
    if (!root) return undefined;

    const updateActiveHeading = () => {
      const rootRect = root.getBoundingClientRect();
      const scrollTop = root.scrollTop;
      const offset = 140;
      let currentHeadingId = headings[0]?.id || "";

      headings.forEach((heading) => {
        const element = headingElementsRef.current[heading.id];
        if (!element) return;

        const elementTop =
          element.getBoundingClientRect().top - rootRect.top + scrollTop;

        if (elementTop <= scrollTop + offset) {
          currentHeadingId = heading.id;
        }
      });

      if (currentHeadingId) {
        setActiveHeading(currentHeadingId);
      }
    };

    const handleScroll = () => {
      updateActiveHeading();
    };

    root.addEventListener("scroll", handleScroll, { passive: true });
    updateActiveHeading();

    return () => {
      root.removeEventListener("scroll", handleScroll);
    };
  }, [headings]);

  const scrollToHeading = (id) => {
    const element = headingElementsRef.current[id];
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <motion.div
      className="projects-page"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.2 }}
    >
      <div className="project-page-container">
        <div className="project-list" ref={projectListRef}>
          <BackButton className="project-back-button" />
          <h3>Projects</h3>
          {projects.map((project) => {
            return (
              <NavLink key={project.name} to={`/project/${project.name}`}>
                {project.name}
              </NavLink>
            );
          })}
        </div>
        {currProject ? (
          <motion.div
            className="project-description"
            key={currProject?.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="project-header">
              <h1>{currProject.name}</h1>
              <div className="stacks">
                {currProject.stack.map((stack) => {
                  return <div key={stack}>{stack}</div>;
                })}
              </div>
              {(currProject.github || currProject.live) && (
                <div className="project-links">
                  {currProject.live && (
                    <a href={currProject.live} target="_blank" rel="noreferrer">
                      Live site ↗
                    </a>
                  )}
                  {currProject.github && (
                    <a href={currProject.github} target="_blank" rel="noreferrer">
                      GitHub ↗
                    </a>
                  )}
                </div>
              )}
            </div>
            <hr />
            {compactToc && headings?.length > 0 && (
              <details className="toc-collapsible" ref={tocDetailsRef}>
                <summary>On this page</summary>
                <ul className="toc-list">
                  {headings.map((heading, index) => (
                    <li
                      key={`heading-${index}`}
                      className={activeHeading === heading.id ? "active" : ""}
                      style={{ marginLeft: `${(heading.level - 1) * 15}px` }}
                      onClick={() => {
                        if (tocDetailsRef.current) tocDetailsRef.current.open = false;
                        scrollToHeading(heading.id);
                      }}
                    >
                      {heading.title}
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {(currProject?.videoLink || currProject?.screenshots) && (
              <>
                <Swiper
                  className="screenshot-swiper"
                  modules={[A11y, FreeMode]}
                  onSwiper={(swiper) => (swiperRef.current = swiper)}
                  onSlidesUpdated={updateSnapping}
                  slidesPerView={"auto"}
                  spaceBetween={20}
                >
                  {currProject.videoLink && (
                    <SwiperSlide className="video-slide">
                      <ProjectVideo
                        src={currProject.videoLink}
                        title={`${currProject.name} video`}
                      />
                    </SwiperSlide>
                  )}
                  {currProject.screenshots &&
                    currProject.screenshots.map((screenshot, index) => {
                      const src = require(
                        `../../assets/screenshots/${screenshot}`,
                      );
                      const alt = `${currProject.name} screenshot ${index + 1}`;
                      return (
                        <SwiperSlide
                          key={`screenshot-${index}`}
                          className="screenshot-slide"
                        >
                          <button
                            type="button"
                            className="screenshot-open"
                            aria-label={`View ${alt} full size`}
                            onClick={() => {
                              // false right after a swipe
                              if (swiperRef.current?.allowClick) {
                                setOpenScreenshot({ src, alt });
                              }
                            }}
                          >
                            <img
                              src={src}
                              alt={alt}
                              loading="lazy"
                              decoding="async"
                              draggable={false}
                            />
                          </button>
                        </SwiperSlide>
                      );
                    })}
                </Swiper>
                <ScreenshotViewer
                  screenshot={openScreenshot}
                  onClose={() => setOpenScreenshot(null)}
                />
                <hr />
              </>
            )}
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: createHeadingRenderer("h1"),
                h2: createHeadingRenderer("h2"),
                h3: createHeadingRenderer("h3"),
                h4: createHeadingRenderer("h4"),
                h5: createHeadingRenderer("h5"),
                h6: createHeadingRenderer("h6"),
                a: ({ node, children, ...props }) => (
                  <a {...props} target="_blank" rel="noreferrer">
                    {children}
                  </a>
                ),
              }}
            >
              {markdown}
            </ReactMarkdown>
          </motion.div>
        ) : null}
        {!compactToc && currProject && headings?.length > 0 && (
          <div className="project-table">
            <h3>Table of Contents</h3>
            <ul className="toc-list">
              {headings.map((heading, index) => (
                <li
                  key={`heading-${index}`}
                  className={activeHeading === heading.id ? "active" : ""}
                  style={{ marginLeft: `${(heading.level - 1) * 15}px` }}
                  onClick={() => scrollToHeading(heading.id)}
                >
                  {heading.title}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default ProjectPage;
