import React, { useEffect, useState } from "react";
import { useSwiperSlide } from "swiper/react";

import useMediaQuery from "../../hooks/useMediaQuery";

// An embedded player keeps every touch to itself, so the slider can't be swiped
// from it. Touch screens get a thumbnail until the video is tapped, and again
// once it has been swiped away.
function ProjectVideo({ src, title }) {
  const isTouch = useMediaQuery("(pointer: coarse)");
  const { isActive } = useSwiperSlide();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!isActive) setPlaying(false);
  }, [isActive]);

  if (isTouch && !playing) {
    const videoId = src.split("/").pop();
    return (
      <button
        type="button"
        className="video-poster"
        aria-label={`Play ${title}`}
        onClick={() => setPlaying(true)}
      >
        <img
          src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`}
          alt=""
          draggable={false}
        />
        <span className="video-play" aria-hidden="true" />
      </button>
    );
  }

  return (
    <iframe
      src={isTouch ? `${src}?autoplay=1&playsinline=1` : src}
      title={title}
      loading="lazy"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
    ></iframe>
  );
}

export default ProjectVideo;
