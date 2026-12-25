import { Swiper, SwiperSlide } from "swiper/react";
import { Grid, Pagination } from "swiper/modules";

import "./styles.css";
import "swiper/css";
import "swiper/css/grid";
import "swiper/css/pagination";

import data from "../../assets/projects.json";
import { Link } from "react-router-dom";

// The page of cards last shown, kept while a project is open so coming back
// to the home page shows the same cards.
let lastSlide = 0;

function ProjectsSection() {
  const projectList = data;
  return (
    <div className="section" id="thirdPage">
      <div className="project-container">
        <div className="project-topbar">
          <h1 className="HTMLTags">{"<projects>"}</h1>
          <button type="button" aria-label="Project layout options">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960">
              <path d="M400-240v-80h160v80H400ZM240-440v-80h480v80H240ZM120-640v-80h720v80H120Z" />
            </svg>
          </button>
        </div>
        <Swiper
          initialSlide={lastSlide}
          onSlideChange={(swiper) => {
            lastSlide = swiper.activeIndex;
          }}
          breakpoints={{
            0: {
              slidesPerView: 1,
              slidesPerGroup: 1,
              grid: {
                rows: 2,
                fill: "row",
              },
              spaceBetween: 18,
            },
            900: {
              slidesPerView: 2,
              slidesPerGroup: 2,
              grid: {
                rows: 2,
                fill: "row",
              },
              spaceBetween: 30,
            },
          }}
          pagination={{
            clickable: true,
          }}
          modules={[Grid, Pagination]}
          className="projects-swiper"
        >
          {projectList.map((project) => {
            return (
              <SwiperSlide key={project.name} className="project-slide">
                <Link className="project-card" to={`/project/${project.name}`}>
                  <div className="project-card__text">
                    <h2>{project.name}</h2>
                    <p>{project.description}</p>
                    <div className="stacks">
                      {project.stack.map((stack) => (
                        <div key={stack}>{stack}</div>
                      ))}
                    </div>
                  </div>
                  {project.image && (
                    <img
                      className="project-card__logo"
                      src={`${process.env.PUBLIC_URL}/assets/projectIcon/${project.image}`}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                </Link>
              </SwiperSlide>
            );
          })}
        </Swiper>
        <h1 className="HTMLTags" style={{ marginLeft: "auto" }}>
          {"</projects>"}
        </h1>
      </div>
    </div>
  );
}

export default ProjectsSection;
