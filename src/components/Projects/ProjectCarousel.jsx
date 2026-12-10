"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import ProjectCard from "./ProjectCard";
import styles from "./Projects.module.css";

// The stack needs at least this many cards so the loop wraps where no one can see it
const MIN_RENDERED = 8;
// Pointer travel before a press counts as a drag instead of a click
const DRAG_THRESHOLD = 6;
// Fastest hover glide, in cards per second (cursor at the edge)
const GLIDE_SPEED = 2.4;
// Spring that pulls the cards toward their target position
const SPRING = 180;
const DAMPING = 26;

const mod = (value, size) => ((value % size) + size) % size;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Hover glide is for a real mouse on a device that can hover, with motion allowed
const subscribeMedia = (query) => (callback) => {
  const list = window.matchMedia(query);
  list.addEventListener("change", callback);
  return () => list.removeEventListener("change", callback);
};
const REDUCED = "(prefers-reduced-motion: reduce)";
const NARROW = "(max-width: 700px)";
const subscribeReduced = subscribeMedia(REDUCED);
const subscribeNarrow = subscribeMedia(NARROW);

// * Where a card sits for its (possibly fractional) distance from the center,
// negative to the left. The first step out is the big one (pushed back, turned
// and shrunk); each step after that adds a little more. The same curve as the
// USDA results carousel, with sideways travel measured in card widths.
function slideStyle(offset, narrow) {
  const distance = Math.abs(offset);
  const side = offset < 0 ? -1 : 1;
  const near = Math.min(distance, 1);
  const far = Math.max(distance - 1, 0);

  const shift = side * (near * 0.74 + far * 0.5);
  const depth = -(near * 160 + far * 110);
  const turn = -side * (near * 32 + far * 6);
  const scale = 1 - near * 0.12 - far * 0.05;
  let opacity = Math.max(0, 1 - far * 0.5);
  if (narrow) opacity *= 1 - near * 0.4;
  const blur = Math.min(distance, 2) * (narrow ? 0.8 : 1.1);

  return {
    visibility: distance > 3 ? "hidden" : "visible",
    zIndex: 100 - Math.round(distance * 10),
    opacity: opacity.toFixed(3),
    filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "none",
    transform:
      `translate3d(calc(var(--card-w) * ${shift.toFixed(4)}), 0, ${depth.toFixed(1)}px) ` +
      `rotateY(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
  };
}

// * Depth carousel with hover glide. Position is a continuous number of cards
// (unbounded, so the loop never has to pick a direction). A spring eases the
// cards toward a target; hovering toward either side pushes the target along,
// faster the closer the cursor is to the edge, and leaving snaps to a card.
// The frame loop writes styles straight to the DOM; React only re-renders when
// the centered card changes. With only a few projects the list is rendered more
// than once (copies hidden from assistive tech) so the card that wraps around
// always travels while invisible.
function ProjectCarousel({ projects, onOpen, activeButtonRef, syncTo }) {
  const total = projects.length;
  const rendered = total * Math.max(1, Math.ceil(MIN_RENDERED / total));

  const viewportRef = useRef(null);
  const slideRefs = useRef([]);
  const motion = useRef({ pos: 0, target: 0, vel: 0, steer: 0, steerGoal: 0, running: false, last: 0, drag: null, swallowClick: false });
  // Which rendered card is centered (React re-renders only when this changes)
  const [activeSlot, setActiveSlot] = useState(0);
  const active = activeSlot % total;
  const reducedMotion = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false);
  const settings = useRef({ reducedMotion, narrow });

  // Shortest signed distance of rendered card j from a position, wrapped to the stack
  const offsetOf = useCallback(
    (j, pos) => {
      let offset = mod(j - pos, rendered);
      if (offset > rendered / 2) offset -= rendered;
      return offset;
    },
    [rendered]
  );

  // * Draw every card for the current position
  const layout = useCallback(() => {
    const { pos } = motion.current;
    slideRefs.current.forEach((el, j) => {
      if (el) Object.assign(el.style, slideStyle(offsetOf(j, pos), settings.current.narrow));
    });
    const slot = mod(Math.round(pos), rendered);
    setActiveSlot((current) => (current === slot ? current : slot));
  }, [offsetOf, rendered]);

  // * Frame loop. Runs only while something is moving, then stops.
  // Kept in a ref so the loop can schedule itself with the latest version
  const frameRef = useRef(null);
  useLayoutEffect(() => {
    frameRef.current = (time) => {
      const m = motion.current;
      const dt = m.last ? Math.min(0.05, (time - m.last) / 1000) : 1 / 60;
      m.last = time;

      if (settings.current.reducedMotion) {
        m.pos = m.target;
        m.vel = 0;
      } else {
        // Glide eases in, and stops at once when released
        m.steer = m.steerGoal ? m.steer + (m.steerGoal - m.steer) * Math.min(1, dt * 6) : 0;
        if (m.steer && !m.drag?.moved) m.target += m.steer * GLIDE_SPEED * dt;
        if (!m.drag?.moved) {
          m.vel += (SPRING * (m.target - m.pos) - DAMPING * m.vel) * dt;
          m.pos += m.vel * dt;
        }
      }
      layout();

      const settled =
        Math.abs(m.target - m.pos) < 0.0015 && Math.abs(m.vel) < 0.002 && !m.steerGoal && !m.drag?.moved;
      if (settled || settings.current.reducedMotion) {
        m.pos = m.target;
        m.vel = 0;
        m.steer = 0;
        layout();
        m.running = false;
        return;
      }
      requestAnimationFrame((t) => frameRef.current(t));
    };
  }, [layout]);

  const kick = useCallback(() => {
    const m = motion.current;
    if (m.running) return;
    m.running = true;
    m.last = 0;
    requestAnimationFrame((t) => frameRef.current(t));
  }, []);

  // * Moves. goTo takes a position on the endless loop; goToIndex a project number.
  const goTo = useCallback(
    (position) => {
      const m = motion.current;
      m.target = Math.round(position);
      m.steerGoal = 0;
      kick();
    },
    [kick]
  );

  const goToIndex = useCallback(
    (index) => {
      const here = Math.round(motion.current.target);
      let diff = mod(index - mod(here, total), total);
      if (diff > total / 2) diff -= total;
      goTo(here + diff);
    },
    [goTo, total]
  );

  // Land on the nearest card, carrying a little of the current speed
  const snap = useCallback(() => {
    const m = motion.current;
    m.steer = 0;
    m.target = Math.round(settings.current.reducedMotion ? m.target : m.pos + m.vel * 0.12);
    kick();
  }, [kick]);

  const step = (delta) => goTo(Math.round(motion.current.target) + delta);

  // Keep settings readable from the frame loop, and redraw when they change
  useLayoutEffect(() => {
    settings.current = { reducedMotion, narrow };
    layout();
  }, [reducedMotion, narrow, layout]);

  // React writes whole-card positions on re-render; redraw the exact ones before paint
  useLayoutEffect(() => {
    layout();
  }, [activeSlot, layout]);

  // Paging inside the project popup moves the carousel along with it
  useEffect(() => {
    if (syncTo !== null && syncTo !== undefined) goToIndex(syncTo);
  }, [syncTo, goToIndex]);

  // * Keyboard: arrow keys move one card, Home and End jump to the first and last
  const handleKeyDown = (event) => {
    const keys = { ArrowRight: () => step(1), ArrowLeft: () => step(-1), Home: () => goToIndex(0), End: () => goToIndex(total - 1) };
    if (keys[event.key]) {
      event.preventDefault();
      keys[event.key]();
    }
  };

  // * Hover glide (mouse only). Inside a dead zone half a card wide nothing moves;
  // past it, glide speed grows with the cursor's distance from the center.
  // Also places the spotlight on the card under the cursor.
  const handlePointerMove = (event) => {
    const card = event.target.closest?.("[data-card]");
    if (card) {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
      card.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
    }

    const m = motion.current;
    if (m.drag) {
      dragMove(event);
      return;
    }
    if (event.pointerType !== "mouse" || settings.current.reducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const box = viewportRef.current.getBoundingClientRect();
    const half = box.width / 2;
    const dx = event.clientX - (box.left + half);
    const cardWidth = slideRefs.current[0]?.offsetWidth || 380;
    const dead = cardWidth * 0.5;
    const reach = Math.max(1, half * 0.88 - dead);
    const amount = clamp((Math.abs(dx) - dead) / reach, 0, 1);
    m.steerGoal = amount > 0 ? Math.sign(dx) * Math.pow(amount, 1.3) : 0;
    if (!m.steerGoal && m.steer) snap();
    kick();
  };

  const handlePointerLeave = () => {
    const m = motion.current;
    if (m.drag) return;
    m.steerGoal = 0;
    snap();
  };

  // * Drag and swipe, with momentum. Capture starts only after the threshold so a
  // plain click still reaches the card's buttons.
  const handlePointerDown = (event) => {
    if (event.button !== 0) return;
    const m = motion.current;
    m.drag = { id: event.pointerId, startX: event.clientX, start: m.pos, lastX: event.clientX, lastT: event.timeStamp, v: 0, moved: false };
    m.steerGoal = 0;
    m.steer = 0;
  };

  const dragMove = (event) => {
    const m = motion.current;
    const d = m.drag;
    if (d.id !== event.pointerId) return;
    const dx = event.clientX - d.startX;
    const perCard = (slideRefs.current[0]?.offsetWidth || 380) * 0.74;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.moved = true;
      viewportRef.current.setPointerCapture?.(event.pointerId);
    }
    const dt = Math.max(1, event.timeStamp - d.lastT) / 1000;
    d.v = -((event.clientX - d.lastX) / perCard) / dt;
    d.lastX = event.clientX;
    d.lastT = event.timeStamp;
    m.pos = d.start - dx / perCard;
    m.target = m.pos;
    m.vel = 0;
    layout();
  };

  const endDrag = (event) => {
    const m = motion.current;
    const d = m.drag;
    if (!d || d.id !== event.pointerId) return;
    m.drag = null;
    if (!d.moved) return;
    m.swallowClick = true;
    setTimeout(() => (m.swallowClick = false), 0);
    m.vel = settings.current.reducedMotion ? 0 : clamp(d.v, -12, 12);
    goTo(m.pos + clamp(d.v * 0.16, -3, 3));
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
        ref={viewportRef}
        className={styles.viewport}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(event) => event.preventDefault()}
      >
        <div className={styles.stage}>
          {Array.from({ length: rendered }, (_, j) => {
            const index = j % total;
            const project = projects[index];
            const offset = offsetOf(j, activeSlot);
            const isActive = offset === 0;

            // After a drag the click is swallowed; a click on a card beside the
            // center brings it forward instead of opening it
            const handleClickCapture = (event) => {
              const m = motion.current;
              if (m.swallowClick || !isActive) {
                event.preventDefault();
                event.stopPropagation();
              }
              if (m.swallowClick) {
                m.swallowClick = false;
                return;
              }
              if (!isActive) goTo(Math.round(m.pos) + Math.round(offsetOf(j, m.pos)));
            };

            return (
              <div
                key={`${j}-${project.id}`}
                ref={(el) => {
                  slideRefs.current[j] = el;
                }}
                data-card=""
                className={`${styles.slide} ${isActive ? styles.slideActive : ""}`}
                style={slideStyle(offset, narrow)}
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
        <button type="button" className={styles.controlButton} onClick={() => step(-1)} aria-label="Previous project">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>

        <div className={styles.meta}>
          <span className={styles.progress} aria-hidden="true">
            <span className={styles.progressFill} style={{ transform: `scaleX(${(active + 1) / total})` }} />
          </span>
          <p className={styles.status} aria-live="polite" aria-atomic="true">
            {active + 1} of {total}
          </p>
        </div>

        <button type="button" className={styles.controlButton} onClick={() => step(1)} aria-label="Next project">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default ProjectCarousel;
