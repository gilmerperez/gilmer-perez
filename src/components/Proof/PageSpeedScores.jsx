"use client";
import { useState } from "react";
import styles from "./Proof.module.css";
import lighthouse from "../../data/lighthouse.json";

const GAUGES = [
  { key: "performance", label: "Performance" },
  { key: "accessibility", label: "Accessibility" },
  { key: "bestPractices", label: "Best Practices" },
  { key: "seo", label: "SEO" },
];

const DEVICES = [
  { key: "mobile", label: "Mobile" },
  { key: "desktop", label: "Desktop" },
];

// * PageSpeed Insights color bands, so the ring stays honest if a score ever drops
function scoreBand(score) {
  if (typeof score !== "number") return styles.gaugeUnknown;
  if (score >= 90) return styles.gaugePass;
  if (score >= 50) return styles.gaugeAverage;
  return styles.gaugeFail;
}

function DeviceIcon({ device }) {
  return device === "mobile" ? (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 1H8a3 3 0 0 0-3 3v16a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V4a3 3 0 0 0-3-3zm-4 20.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM17 17H7V4h10v13z" />
    </svg>
  ) : (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20 18c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2H0v2h24v-2h-4zM4 6h16v10H4V6z" />
    </svg>
  );
}

// * The score card, styled after a PageSpeed Insights report: a Mobile and
// Desktop switch, four score gauges whose arc fills to the score, and the
// Agentic Browsing check. Built with HTML and CSS, not SVG text.
function PageSpeedScores() {
  const [device, setDevice] = useState("mobile");
  const report = lighthouse[device];
  const agentic = report.agenticBrowsing;
  const agenticPass = agentic.passed === agentic.total;

  return (
    <div className={styles.scores}>
      <div className={styles.devices} role="group" aria-label="Report for">
        {DEVICES.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={device === item.key}
            className={styles.deviceTab}
            onClick={() => setDevice(item.key)}
          >
            <DeviceIcon device={item.key} />
            {item.label}
          </button>
        ))}
      </div>

      <div className={styles.gauges}>
        {GAUGES.map((gauge) => {
          const score = report.scores[gauge.key];
          const known = typeof score === "number";
          return (
            <div key={gauge.key} className={styles.gauge}>
              <div
                role="img"
                style={{ "--score": known ? score : 0 }}
                aria-label={known ? `${gauge.label} score: ${score} out of 100` : `${gauge.label} score not measured yet`}
                className={`${styles.ring} ${scoreBand(score)}`}
              >
                {known ? score : "--"}
              </div>
              <span className={styles.gaugeLabel}>{gauge.label}</span>
            </div>
          );
        })}

        <div className={styles.gauge}>
          <div
            role="img"
            aria-label={`Agentic Browsing: ${agentic.passed} of ${agentic.total} checks passed`}
            className={`${styles.agentic} ${agenticPass ? styles.gaugePass : styles.gaugeAverage}`}
          >
            <span aria-hidden="true" className={styles.agenticDot} />
            {agentic.passed}/{agentic.total}
          </div>
          <span className={styles.gaugeLabel}>Agentic Browsing</span>
        </div>
      </div>

      <div className={styles.rule} />

      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span aria-hidden="true" className={`${styles.legendSwatch} ${styles.swatchFail}`}></span>0–49
        </span>
        <span className={styles.legendItem}>
          <span aria-hidden="true" className={`${styles.legendSwatch} ${styles.swatchAverage}`}></span>50–89
        </span>
        <span className={styles.legendItem}>
          <span aria-hidden="true" className={`${styles.legendSwatch} ${styles.swatchPass}`}></span>90–100
        </span>
      </div>
    </div>
  );
}

export default PageSpeedScores;
