"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./Proof.module.css";
// The switch, panel and scan-line wipe are shared with the Reporting section
import swap from "../ReportTranslator/ReportTranslator.module.css";
import { personSchema } from "../../data/schema";

const VIEWS = [
  { id: "code", label: "What They Read" },
  { id: "meaning", label: "What It Means" },
];

const SWAP_MS = 900; // matches the scan animation in ReportTranslator.module.css

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Readable label for a link: "github.com/gilmerperez" instead of the full URL
const shortUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

// Code view: the exact JSON-LD on this page
function CodeView() {
  return (
    <div className={styles.codeView}>
      <div className={styles.codeHeader}>application/ld+json</div>
      <pre className={styles.code} tabIndex={0} aria-label="Person schema for this page">
        {JSON.stringify(personSchema, null, 2)}
      </pre>
    </div>
  );
}

// * Meaning view: the same object read the way a search engine understands it.
// Every row is built from personSchema, and its tag shows the key it came from.
function MeaningView({ animate }) {
  const person = personSchema;
  const place = [person.address.addressLocality, person.address.addressRegion, person.address.addressCountry].join(", ");
  const rows = [
    { key: "@type", label: "Who this page is about", value: `A ${person["@type"].toLowerCase()}: ${person.name}` },
    { key: "jobTitle", label: "What he does", value: person.jobTitle },
    {
      key: "knowsAbout",
      label: "Topics to connect him with",
      value: (
        <span className={styles.meaningChips}>
          {person.knowsAbout.map((topic) => (
            <span key={topic} className={styles.meaningChip}>
              {topic}
            </span>
          ))}
        </span>
      ),
    },
    {
      key: "sameAs",
      label: "The same person on",
      value: (
        <span className={styles.meaningLinks}>
          {person.sameAs.map((url) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              {shortUrl(url)}
            </a>
          ))}
        </span>
      ),
    },
    { key: "alumniOf", label: "Studied at", value: person.alumniOf.name },
    { key: "address", label: "Based in", value: place },
    { key: "url", label: "Official website", value: shortUrl(person.url) },
  ];

  return (
    <div className={animate ? `${styles.meaning} ${styles.meaningEnter}` : styles.meaning}>
      {/* The summary card, the way a knowledge panel would show it */}
      <div className={styles.meaningHead}>
        <Image src={person.image.replace(person.url, "")} alt={person.name} width={72} height={72} className={styles.meaningPhoto} />
        <div className={styles.meaningIntro}>
          <h4 className={styles.meaningName}>{person.name}</h4>
          <span className={styles.meaningRole}>{person.jobTitle}</span>
          <p className={styles.meaningDescription}>{person.description}</p>
        </div>
      </div>

      <dl className={styles.meaningRows}>
        {rows.map((row, i) => (
          <div key={row.key} className={styles.meaningRow} style={{ "--i": i }}>
            <dt className={styles.meaningLabel}>
              {row.label}
              <span className={styles.meaningKey}>&quot;{row.key}&quot;</span>
            </dt>
            <dd className={styles.meaningValue}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function renderView(view, animate) {
  return view === "meaning" ? <MeaningView animate={animate} /> : <CodeView />;
}

// * Two-way switch between the raw schema and what it means, with the same
// scan-line wipe as the Reporting section
function SchemaTranslator() {
  const [view, setView] = useState("code");
  // The view being wiped away while the scan line crosses the panel
  const [leaving, setLeaving] = useState(null);
  const [swaps, setSwaps] = useState(0);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const showView = (next) => {
    if (next === view) return;
    clearTimeout(timer.current);
    setSwaps((n) => n + 1);
    setView(next);
    if (prefersReducedMotion()) {
      setLeaving(null);
      return;
    }
    setLeaving(view);
    timer.current = setTimeout(() => setLeaving(null), SWAP_MS);
  };

  // To the meaning view the scan runs left to right, back to the code right to left
  const direction = view === "meaning" ? swap.forward : swap.backward;

  return (
    <>
      <div
        role="group"
        aria-label="Schema view"
        className={view === "meaning" ? `${swap.toggle} ${swap.toggleOwner}` : swap.toggle}
      >
        <span aria-hidden="true" className={swap.thumb}></span>
        {VIEWS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={view === option.id}
            onClick={() => showView(option.id)}
            className={view === option.id ? `${swap.option} ${swap.optionActive}` : swap.option}
          >
            {option.id === "code" ? (
              <svg aria-hidden="true" className={swap.optionIcon} width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5" />
              </svg>
            ) : (
              <svg aria-hidden="true" className={swap.optionIcon} width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8" cy="5.5" r="2.5" />
                <path d="M3 13.5c.6-2.6 2.6-4 5-4s4.4 1.4 5 4" />
              </svg>
            )}
            {option.label}
          </button>
        ))}
      </div>

      {/* On a switch, the old view stays on top while a scan line crosses the
          panel and wipes it into the new one */}
      <div className={`${swap.panel} ${styles.schemaPanel} ${direction}`}>
        {leaving && (
          <div key={`out-${swaps}`} aria-hidden="true" className={`${swap.layer} ${swap.layerOut} ${styles.schemaLayer}`}>
            {renderView(leaving, false)}
          </div>
        )}
        <div key={`in-${swaps}`} className={`${swap.layer} ${styles.schemaLayer}`}>
          {renderView(view, swaps > 0)}
        </div>
        {leaving && (
          <span key={`scan-${swaps}`} aria-hidden="true" className={swap.scan}>
            <span className={swap.scanLine}></span>
          </span>
        )}
      </div>
    </>
  );
}

export default SchemaTranslator;
