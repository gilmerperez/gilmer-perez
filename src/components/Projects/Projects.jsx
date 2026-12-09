"use client";
import { useRef, useState } from "react";
import ProjectCarousel from "./ProjectCarousel";
import ProjectModal from "./ProjectModal";
import styles from "./Projects.module.css";
import projects from "../../data/projects.json";
import SectionHeading from "../SectionHeading/SectionHeading";

const mod = (value, size) => ((value % size) + size) % size;

function Projects() {
  const [openIndex, setOpenIndex] = useState(null);
  // Unbounded step count for the carousel (see ProjectCarousel.jsx)
  const [position, setPosition] = useState(0);
  // The centered card's Learn More button, where focus returns when the modal closes
  const activeButtonRef = useRef(null);

  const move = (steps) => setPosition((current) => current + steps);

  // Paging inside the modal moves the carousel too, the short way around the loop,
  // so the project on screen is the one centered when the modal closes
  const navigateModal = (index) => {
    setOpenIndex(index);
    setPosition((current) => {
      const total = projects.length;
      let diff = mod(index - mod(current, total), total);
      if (diff > total / 2) diff -= total;
      return current + diff;
    });
  };

  const closeProject = () => {
    setOpenIndex(null);
    activeButtonRef.current?.focus();
  };

  return (
    <section id="projects" className={styles.section} aria-labelledby="projects-title">
      <SectionHeading eyebrow="07 / PROJECTS" title="Custom Code Is Still My Favorite Part" titleId="projects-title">
        Front-end development and UI/UX design is where I started and what I enjoy most. Every site below is custom
        built, responsive, and structured for search. Browse with the arrows, swipe, or tap a card on either side, and
        open any project to look inside.
      </SectionHeading>

      <ProjectCarousel
        projects={projects}
        position={position}
        onMove={move}
        onOpen={setOpenIndex}
        activeButtonRef={activeButtonRef}
      />

      <ProjectModal projects={projects} openIndex={openIndex} onClose={closeProject} onNavigate={navigateModal} />
    </section>
  );
}

export default Projects;
