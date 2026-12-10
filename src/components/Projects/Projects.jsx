"use client";
import { useRef, useState } from "react";
import ProjectCarousel from "./ProjectCarousel";
import ProjectModal from "./ProjectModal";
import styles from "./Projects.module.css";
import projects from "../../data/projects.json";
import SectionHeading from "../SectionHeading/SectionHeading";

function Projects() {
  const [openIndex, setOpenIndex] = useState(null);
  // The centered card's Learn More button, where focus returns when the popup closes
  const activeButtonRef = useRef(null);

  const closeProject = () => {
    setOpenIndex(null);
    activeButtonRef.current?.focus();
  };

  return (
    <section id="projects" className={styles.section} aria-labelledby="projects-title">
      <SectionHeading eyebrow="07 / PROJECTS" title="Custom Code Is Still My Favorite Part" titleId="projects-title">
        Front-end development and UI/UX design is where I started and what I enjoy most. Every site below is custom
        built, responsive, and structured for search. Point toward either side to glide through them, use the
        arrows or swipe, and open any project to look inside.
      </SectionHeading>

      {/* syncTo: paging inside the popup moves the carousel along with it */}
      <ProjectCarousel projects={projects} onOpen={setOpenIndex} activeButtonRef={activeButtonRef} syncTo={openIndex} />

      <ProjectModal projects={projects} openIndex={openIndex} onClose={closeProject} onNavigate={setOpenIndex} />
    </section>
  );
}

export default Projects;
