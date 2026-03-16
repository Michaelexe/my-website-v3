import React, { useEffect, useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Link, NavLink, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import projects from "../../assets/projects.json";

import "./styles.css";
import "swiper/css";

function ProjectPage() {
  const { name } = useParams();
  const [currProject, setCurrProject] = useState();
  const [markdown, setMarkdown] = useState();
  const [headings, setHeadings] = useState([]);
  const [activeHeading, setActiveHeading] = useState("");
  const headingElementsRef = useRef({});

  useEffect(() => {
    const project = projects.find((p) => p.name === name);
    setCurrProject(project);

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
        })
        .catch((err) => console.error("Error loading markdown:", err));
    } else {
      setMarkdown();
      setHeadings();
    }
  }, [name]);

  useEffect(() => {
    if (!headings || headings.length === 0) return;

    const observerOptions = {
      root: null,
      rootMargin: "0px",
      threshold: 1,
    };

    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        console.log(entry);
        if (entry.isIntersecting) {
          setActiveHeading(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(
      observerCallback,
      observerOptions,
    );

    // Wait for DOM to be ready
    const timeoutId = setTimeout(() => {
      // Observe all heading elements using refs
      headings.forEach((heading) => {
        const element = headingElementsRef.current[heading.id];
        if (element) {
          observer.observe(element);
        }
      });
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, [headings]);

  const scrollToHeading = (id) => {
    const element = headingElementsRef.current[id];
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    console.log(activeHeading);
  }, [activeHeading]);

  return (
    <motion.div
      className="projects-page"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.2 }}
    >
      <div className="project-page-container">
        <div className="project-list">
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
            </div>
            <hr />
            {(currProject?.videoLink || currProject?.screenshots) && (
              <>
                <Swiper
                  className="screenshot-swiper"
                  slidesPerView={"auto"}
                  spaceBetween={20}
                >
                  {currProject.videoLink && (
                    <SwiperSlide className="video-slide">
                      <iframe src={currProject.videoLink}></iframe>
                    </SwiperSlide>
                  )}
                  {currProject.screenshots &&
                    currProject.screenshots.map((screenshot, index) => {
                      return (
                        <SwiperSlide
                          key={`screenshot-${index}`}
                          className="screenshot-slide"
                        >
                          <img
                            src={require(
                              `../../assets/screenshots/${screenshot}`,
                            )}
                            alt=""
                          />
                        </SwiperSlide>
                      );
                    })}
                </Swiper>
                <hr />
              </>
            )}
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ node, ...props }) => {
                  const id = props.children
                    .toString()
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "");
                  return (
                    <h1
                      id={id}
                      ref={(el) => (headingElementsRef.current[id] = el)}
                      {...props}
                    />
                  );
                },
                h2: ({ node, ...props }) => {
                  const id = props.children
                    .toString()
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "");
                  return (
                    <h2
                      id={id}
                      ref={(el) => (headingElementsRef.current[id] = el)}
                      {...props}
                    />
                  );
                },
                h3: ({ node, ...props }) => {
                  const id = props.children
                    .toString()
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "");
                  return (
                    <h3
                      id={id}
                      ref={(el) => (headingElementsRef.current[id] = el)}
                      {...props}
                    />
                  );
                },
                h4: ({ node, ...props }) => {
                  const id = props.children
                    .toString()
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "");
                  return (
                    <h4
                      id={id}
                      ref={(el) => (headingElementsRef.current[id] = el)}
                      {...props}
                    />
                  );
                },
                h5: ({ node, ...props }) => {
                  const id = props.children
                    .toString()
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "");
                  return (
                    <h5
                      id={id}
                      ref={(el) => (headingElementsRef.current[id] = el)}
                      {...props}
                    />
                  );
                },
                h6: ({ node, ...props }) => {
                  const id = props.children
                    .toString()
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "");
                  return (
                    <h6
                      id={id}
                      ref={(el) => (headingElementsRef.current[id] = el)}
                      {...props}
                    />
                  );
                },
              }}
            >
              {markdown}
            </ReactMarkdown>
          </motion.div>
        ) : null}
        {currProject && headings?.length > 0 && (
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
