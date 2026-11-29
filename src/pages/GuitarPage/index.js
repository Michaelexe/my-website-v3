import React from "react";
import { motion } from "framer-motion";
import { useParams } from "react-router-dom";

import data from "../../assets/guitar.json";
import BackButton from "../../components/BackButton";
import "./styles.css";

function GuitarPage() {
  const { name } = useParams();
  return (
    <motion.div
      className="guitar-page flexColumn flexAlignCenter"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.2 }}
    >
      <BackButton className="guitar-page__back" />
      <div className="container">
        <div className="video">
          <video controls playsInline preload="metadata">
            <source
              src={require(`../../assets/guitar/${data[name].video}`)}
              type="video/mp4"
            />
          </video>
          <h1>
            {data[name].artist} - {name}
          </h1>
        </div>
        {data[name].tab ? null : (
          <div className="no-tab flex flexJustifyAndAlignCenter">
            <h2>Tabs are coming soon...</h2>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default GuitarPage;
