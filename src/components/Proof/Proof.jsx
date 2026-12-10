import styles from "./Proof.module.css";
import PageSpeedScores from "./PageSpeedScores";
import { personSchema } from "../../data/schema";
import SectionHeading from "../SectionHeading/SectionHeading";

function Proof() {
  // The code panel prints the exact object injected as JSON-LD on this page
  const schemaCode = JSON.stringify(personSchema, null, 2);

  return (
    <section id="proof" className={styles.section} aria-labelledby="proof-title">
      <SectionHeading eyebrow="05 / PROOF" title="This Site Does What I Sell" titleId="proof-title">
        The page you are reading is built the way I build for clients. These are its real PageSpeed Insights scores and
        the structured data it sends to search engines.
      </SectionHeading>

      {/* PageSpeed Insights scores, mobile and desktop */}
      <PageSpeedScores />

      {/* Schema explainer */}
      <div className={styles.schema}>
        <div className={styles.explainer}>
          <h3 className={styles.explainerTitle}>What Search Engines Read</h3>
          <p className={styles.explainerText}>
            This is <strong>structured data</strong>, also called schema markup. Visitors never see it. Search engines
            and AI assistants read it to understand who a page is about and what they do. It is how a business gets its
            star ratings, hours, and prices to show up right in the search results.
          </p>
          <div className={styles.keys}>
            <span>
              <span className={styles.key}>&quot;@type&quot;: &quot;Person&quot;</span> tells them this page is about a
              person.
            </span>
            <span>
              <span className={styles.key}>&quot;jobTitle&quot;</span> tells them what I do.
            </span>
            <span>
              <span className={styles.key}>&quot;knowsAbout&quot;</span> tells them which topics to connect me with.
            </span>
          </div>
          <p className={styles.note}>
            The code shown here is the actual schema running on this page. I set this up for every site I work on.
          </p>
        </div>

        <div className={styles.codePanel}>
          <div className={styles.codeHeader}>application/ld+json</div>
          <pre className={styles.code} tabIndex={0} aria-label="Person schema for this page">
            {schemaCode}
          </pre>
        </div>
      </div>
    </section>
  );
}

export default Proof;
