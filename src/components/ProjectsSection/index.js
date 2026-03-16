import { Swiper, SwiperSlide } from "swiper/react";
import { Grid, Pagination } from "swiper/modules";

import "./styles.css";
import "swiper/css";
import "swiper/css/grid";
import "swiper/css/pagination";

import data from "../../assets/projects.json";
import { useState } from "react";
import { Link } from "react-router-dom";

function ProjectsSection() {
  const [projectList, setProjectList] = useState(data);
  return (
    <div className="section">
      <div className="project-container">
        <div className="project-topbar">
          <h1 className="HTMLTags">{"<projects>"}</h1>
          <button>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960">
              <path d="M400-240v-80h160v80H400ZM240-440v-80h480v80H240ZM120-640v-80h720v80H120Z" />
            </svg>
          </button>
        </div>
        <Swiper
          slidesPerView={2}
          grid={{
            rows: 2,
            fill: "row",
          }}
          spaceBetween={30}
          pagination={{
            clickable: true,
          }}
          modules={[Grid, Pagination]}
          className="projects-swiper"
          slidesPerGroup={2}
        >
          {projectList.map((project) => {
            return (
              <SwiperSlide
                style={{
                  backgroundImage: `url(/assets/projectIcon/${project.image})`,
                }}
                className="project-slide"
              >
                <Link className="project-card" to={`/project/${project.name}`}>
                  <h2>{project.name}</h2>
                  <p>{project.description}</p>
                  <div className="stacks">
                    {project.stack.map((stack) => (
                      <div>{stack}</div>
                    ))}
                  </div>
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
