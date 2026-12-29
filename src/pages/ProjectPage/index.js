import React, { useEffect, useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, FreeMode } from "swiper/modules";
import { NavLink, useNavigate, useParams } from "react-router-dom";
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

const toId = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const findHeading = (article, id) =>
  article?.querySelector(`#${CSS.escape(id)}`);

const createHeadingRenderer =
  (Tag) =>
  ({ node, children, ...props }) => (
    <Tag id={toId(children.toString())} {...props}>
      {children}
    </Tag>
  );

// Defined once: new functions on every render would make React rebuild every
// heading each time the highlighted one changes, in the middle of a scroll.
const markdownComponents = {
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
};

function ProjectPage() {
  const { name } = useParams();
  const navigate = useNavigate();
  const [currProject, setCurrProject] = useState();
  const [markdown, setMarkdown] = useState();
  const [headings, setHeadings] = useState([]);
  const [activeHeading, setActiveHeading] = useState("");
  const [openScreenshot, setOpenScreenshot] = useState(null);
  const swiperRef = useRef(null);
  const pageRef = useRef(null);
  const articleRef = useRef(null);
  const tocDetailsRef = useRef(null);
  // tablets/phones: table of contents collapses into the article
  const compactToc = useMediaQuery("(max-width: 1199px)");
  // phones: the project list becomes a dropdown
  const isPhone = useMediaQuery("(max-width: 899px)");

  // room below the article so that even its last heading can reach the top
  useEffect(() => {
    const root = document.getElementById("root");
    const page = pageRef.current;
    const article = articleRef.current;
    if (!root || !article || !headings.length) return undefined;

    const update = () => {
      const last = findHeading(article, headings[headings.length - 1].id);
      if (!last) return;
      const below =
        article.getBoundingClientRect().bottom -
        last.getBoundingClientRect().top;
      const margin = parseFloat(getComputedStyle(last).scrollMarginTop);
      const room = Math.max(0, root.clientHeight - margin - below);
      page.style.setProperty("--end-room", `${Math.ceil(room)}px`);
    };

    const observer = new ResizeObserver(update);
    observer.observe(article);
    observer.observe(root);
    return () => {
      observer.disconnect();
      page.style.removeProperty("--end-room");
    };
  }, [headings]);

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
            const id = toId(title);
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
        const element = findHeading(articleRef.current, heading.id);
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
    findHeading(articleRef.current, id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const renderToc = (onPick) => (
    <ul className="toc-list">
      {headings.map((heading, index) => (
        <li
          key={`heading-${index}`}
          className={activeHeading === heading.id ? "active" : ""}
          style={{ marginLeft: `${(heading.level - 1) * 15}px` }}
        >
          <button type="button" onClick={() => onPick(heading.id)}>
            {heading.title}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <motion.div
      className="projects-page"
      ref={pageRef}
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.2 }}
    >
      <div className="project-page-container">
        <div className="project-list">
          <BackButton className="project-back-button" />
          {isPhone ? (
            <select
              className="project-select"
              aria-label="Project"
              value={currProject?.name ?? ""}
              onChange={(e) => navigate(`/project/${e.target.value}`)}
            >
              {!currProject && <option value="">Choose a project</option>}
              {projects.map((project) => (
                <option key={project.name}>{project.name}</option>
              ))}
            </select>
          ) : (
            <>
              <h3>Projects</h3>
              {projects.map((project) => (
                <NavLink key={project.name} to={`/project/${project.name}`}>
                  {project.name}
                </NavLink>
              ))}
            </>
          )}
        </div>
        {currProject ? (
          <motion.div
            className="project-description"
            ref={articleRef}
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
                {renderToc((id) => {
                  if (tocDetailsRef.current) tocDetailsRef.current.open = false;
                  scrollToHeading(id);
                })}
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
              components={markdownComponents}
            >
              {markdown}
            </ReactMarkdown>
          </motion.div>
        ) : null}
        {!compactToc && currProject && headings?.length > 0 && (
          <div className="project-table">
            <h3>Table of Contents</h3>
            {renderToc(scrollToHeading)}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default ProjectPage;
