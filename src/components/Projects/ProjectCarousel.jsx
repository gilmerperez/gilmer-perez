"use client";
import { useRef } from "react";
import ProjectCard from "./ProjectCard";
import styles from "./Projects.module.css";

// Horizontal travel that counts as a swipe instead of a tap
const SWIPE_THRESHOLD = 40;
// The stack needs at least this many cards so the loop wraps where no one can see it
const MIN_RENDERED = 8;

const mod = (value, size) => ((value % size) + size) % size;

// * Where a card sits for its distance from the center (negative is left).
// The centered card faces the viewer; the cards beside it sit behind it, smaller,
// turned toward the middle, blurred, and fading out two steps away.
// Each step out moves half a card width sideways, 110px back, 5% smaller and
// 6 degrees more turned (the same depth curve as the USDA results carousel).
function slideStyle(offset) {
  const distance = Math.abs(offset);
  if (distance === 0) return { zIndex: 100 };

  const side = Math.sign(offset);
  const shift = 0.24 + 0.5 * distance;
  const depth = -50 - 110 * distance;
  const scale = 0.93 - 0.05 * distance;
  const turn = -side * (26 + 6 * distance);

  return {
    zIndex: 100 - distance * 10,
    opacity: distance === 1 ? 1 : distance === 2 ? 0.5 : 0,
    filter: `blur(${distance === 1 ? 1.1 : 2.2}px)`,
    transform: `translate3d(calc(var(--card-w) * ${side * shift}), 0, ${depth}px) rotateY(${turn}deg) scale(${scale})`,
  };
}

// * Depth carousel. Every card shares one grid cell, so the stage is as tall as
// the tallest card, and CSS transitions ease each card to its new spot.
// `position` is an unbounded step count owned by Projects.jsx, so moving left or
// right never has to pick a direction around the loop. With only a few projects
// the list is rendered more than once (the extra copies are hidden from assistive
// tech), so the card that wraps around always travels while it is invisible.
function ProjectCarousel({ projects, position, onMove, onOpen, activeButtonRef }) {
  const total = projects.length;
  const copies = Math.max(1, Math.ceil(MIN_RENDERED / total));
  const rendered = total * copies;
  const activeIndex = mod(position, total);
  const swipe = useRef(null);

  // * Keyboard: arrow keys move one card when focus is anywhere in the carousel
  const handleKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      onMove(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      onMove(-1);
    }
  };

  // * Swipe. A press that travels far enough sideways moves one card, and the
  // click that follows it is swallowed so it does not also open a project.
  const handlePointerDown = (event) => {
    swipe.current = { x: event.clientX, y: event.clientY, moved: false };
  };

  const handlePointerUp = (event) => {
    const start = swipe.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      start.moved = true;
      onMove(dx < 0 ? 1 : -1);
    }
  };

  return (
    <div
      className={styles.carousel}
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects"
      onKeyDown={handleKeyDown}
    >
      <div
        className={styles.viewport}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => (swipe.current = null)}
        onDragStart={(event) => event.preventDefault()}
      >
        <div className={styles.stage}>
          {Array.from({ length: rendered }, (_, j) => {
            const index = j % total;
            const project = projects[index];
            // Shortest signed distance from the centered step, wrapped to the rendered stack
            let offset = mod(j - position, rendered);
            if (offset > rendered / 2) offset -= rendered;
            const isActive = offset === 0;

            // A click on a card beside the center brings it forward instead of opening it
            const handleClickCapture = (event) => {
              if (swipe.current?.moved) {
                event.preventDefault();
                event.stopPropagation();
                swipe.current = null;
                return;
              }
              if (!isActive) {
                event.preventDefault();
                event.stopPropagation();
                onMove(offset);
              }
            };

            return (
              <div
                key={`${j}-${project.id}`}
                className={`${styles.slide} ${isActive ? styles.slideActive : ""}`}
                style={slideStyle(offset)}
                onClickCapture={handleClickCapture}
                {...(isActive
                  ? { role: "group", "aria-roledescription": "slide", "aria-label": `${index + 1} of ${total}: ${project.title}` }
                  : { "aria-hidden": "true" })}
              >
                <ProjectCard
                  project={project}
                  inactive={!isActive}
                  onOpen={() => onOpen(index)}
                  buttonRef={isActive ? activeButtonRef : undefined}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls: previous, progress and count, next */}
      <div className={styles.controls}>
        <button type="button" className={styles.controlButton} onClick={() => onMove(-1)} aria-label="Previous project">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>

        <div className={styles.meta}>
          <span className={styles.progress} aria-hidden="true">
            <span className={styles.progressFill} style={{ transform: `scaleX(${(activeIndex + 1) / total})` }} />
          </span>
          <p className={styles.status} aria-live="polite" aria-atomic="true">
            {activeIndex + 1} of {total}
          </p>
        </div>

        <button type="button" className={styles.controlButton} onClick={() => onMove(1)} aria-label="Next project">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default ProjectCarousel;
