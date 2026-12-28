import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";

import "./styles.css";
import "swiper/css";
import "swiper/css/pagination";

import data from "../../assets/projects.json";
import { Link } from "react-router-dom";
import useMediaQuery from "../../hooks/useMediaQuery";

// First project on the page of cards last shown, kept while a project is open
// (and across a resize) so the same cards are shown again.
let lastProject = 0;

function ProjectsSection() {
  const isWide = useMediaQuery("(min-width: 900px)");
  // Each slide is one full page of cards, so they always read in the order of
  // projects.json: 1, 2 on a phone and 1, 2 / 3, 4 on a wider screen.
  const perPage = isWide ? 4 : 2;
  const pages = [];
  for (let i = 0; i < data.length; i += perPage) {
    pages.push(data.slice(i, i + perPage));
  }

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
          key={perPage}
          initialSlide={Math.floor(lastProject / perPage)}
          onSlideChange={(swiper) => {
            lastProject = swiper.activeIndex * perPage;
          }}
          spaceBetween={isWide ? 30 : 18}
          pagination={{
            clickable: true,
          }}
          modules={[Pagination]}
          className="projects-swiper"
        >
          {pages.map((projects) => (
            <SwiperSlide key={projects[0].name} className="project-page">
              {projects.map((project) => (
                <div key={project.name} className="project-slide">
                  <Link
                    className="project-card"
                    to={`/project/${project.name}`}
                  >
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
                </div>
              ))}
            </SwiperSlide>
          ))}
        </Swiper>
        <h1 className="HTMLTags" style={{ marginLeft: "auto" }}>
          {"</projects>"}
        </h1>
      </div>
    </div>
  );
}

export default ProjectsSection;
