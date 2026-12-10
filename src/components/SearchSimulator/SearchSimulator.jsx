"use client";
import { useState } from "react";
import tabs from "../../data/search.json";
import styles from "./SearchSimulator.module.css";
import SectionHeading from "../SectionHeading/SectionHeading";

// * A results page laid out like Google's: the same type sizes, colors, and
// result anatomy. The logo stays generic (no search engine's wordmark).
// "Your Business" is always the item ringed in blue. Bracketed placeholders
// like [your service] are intentional.

const STARS = "★★★★★";

// Site icon in a round frame, like the favicons beside each result
function SiteIcon({ letter = "Y", plain = false, small = false }) {
  const className = [styles.favFrame, small ? styles.favFrameSmall : "", plain ? styles.favPlain : ""].join(" ");
  return (
    <span className={className} aria-hidden="true">
      <span className={styles.favLetter}>{letter}</span>
    </span>
  );
}

function MoreIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="#4d5156" className={styles.moreIcon}>
      <circle cx="12" cy="5" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="12" cy="19" r="2" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5f6368" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

// Favicon, site name, and breadcrumb URL above a result title
function Source({ name, url, letter, plain }) {
  return (
    <div className={styles.source}>
      <SiteIcon letter={letter} plain={plain} />
      <span className={styles.sourceText}>
        <span className={styles.sourceName}>{name}</span>
        <span className={styles.sourceUrl}>
          {url}
          <MoreIcon />
        </span>
      </span>
    </div>
  );
}

function OrganicResults() {
  return (
    <>
      <div className={`${styles.result} ${styles.highlight}`}>
        <Source name="Your Business" url="https://yourbusiness.com › services" />
        <span className={styles.title}>Your Business | [Service] in [Your City]</span>
        <span className={styles.rich}>
          <span className={styles.stars}>{STARS}</span> Rating: [your rating] · [your reviews] reviews · [price range]
        </span>
        <span className={styles.snippet}>
          A clear description written for people, with the <b>service</b> and the <b>city</b> in it. Ratings, hours,
          and prices show up right here when the page has schema markup.
        </span>
        <div className={styles.sitelinks}>
          {[
            ["Services", "Everything you offer, on one page."],
            ["Pricing", "Clear prices and packages."],
            ["Reviews", "What your customers say."],
            ["Contact", "Call, email, or book online."],
          ].map(([title, text]) => (
            <span key={title} className={styles.sitelink}>
              <span className={styles.sitelinkTitle}>{title}</span>
              <span className={styles.sitelinkText}>{text}</span>
            </span>
          ))}
        </div>
      </div>

      <div className={styles.paa}>
        <span className={styles.blockHeading}>
          People also ask
          <MoreIcon />
        </span>
        {["How much does [your service] cost?", "Who is the best [your service] in [your city]?", "Is it worth paying for [your service]?"].map(
          (question) => (
            <span key={question} className={styles.paaRow}>
              <span>{question}</span>
              <Chevron />
            </span>
          )
        )}
        <span className={styles.feedback}>Feedback</span>
      </div>

      <div className={`${styles.result} ${styles.faded}`}>
        <Source name="Competitor" url="https://competitor.com" letter="C" plain />
        <span className={styles.title}>A Competitor, Below You</span>
        <span className={styles.snippet}>Their description goes here.</span>
      </div>
    </>
  );
}

function MapResults() {
  return (
    <>
      <div className={styles.placesHead}>
        <span className={styles.blockHeading}>
          Places
          <MoreIcon />
        </span>
        <span className={styles.filters}>
          {["Rating", "Hours"].map((filter) => (
            <span key={filter} className={styles.filter}>
              {filter}
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="#5f6368">
                <path d="M7 10l5 5 5-5z" />
              </svg>
            </span>
          ))}
        </span>
      </div>

      <svg aria-hidden="true" focusable="false" viewBox="0 0 640 190" preserveAspectRatio="xMidYMid slice" className={styles.map}>
        <rect x="0" y="0" width="640" height="190" fill="#e8eaed" />
        <path d="M0 150 C120 120 200 175 330 140 S560 110 640 135 L640 190 L0 190 Z" fill="#aadaff" />
        <rect x="60" y="20" width="110" height="64" rx="8" fill="#c8e6c9" />
        <rect x="430" y="28" width="150" height="50" rx="8" fill="#c8e6c9" />
        <path d="M0 100 L640 62" stroke="#ffffff" strokeWidth="12" />
        <path d="M210 0 L250 190" stroke="#ffffff" strokeWidth="10" />
        <path d="M400 0 L372 190" stroke="#ffffff" strokeWidth="10" />
        <path d="M0 40 L640 118" stroke="#ffffff" strokeWidth="6" />
        <path d="M0 100 L640 62" stroke="#fde293" strokeWidth="4" />
        {/* Red place pins, the first one is yours */}
        {[
          [318, 62, 1.25],
          [150, 120, 1],
          [505, 104, 1],
        ].map(([x, y, scale]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
            <path d="M0 -22 C-9 -22 -15 -15 -15 -7 C-15 4 0 16 0 16 C0 16 15 4 15 -7 C15 -15 9 -22 0 -22 Z" fill="#ea4335" stroke="#b31412" strokeWidth="1" />
            <circle cx="0" cy="-8" r="5" fill="#a50e0e" />
          </g>
        ))}
      </svg>

      <div className={styles.places}>
        <div className={`${styles.place} ${styles.highlight}`}>
          <span className={styles.placeInfo}>
            <span className={styles.placeName}>Your Business</span>
            <span className={styles.placeLine}>
              [rating] <span className={styles.stars}>{STARS}</span> ([reviews]) · [Service]
            </span>
            <span className={styles.placeLine}>[Years] years in business · [Your City]</span>
            <span className={styles.placeLine}>
              <span className={styles.open}>Open</span> · Closes [time]
            </span>
          </span>
          <span className={styles.placeActions}>
            <span className={styles.placeAction}>
              <span className={styles.placeActionIcon}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1a73e8" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
                </svg>
              </span>
              Website
            </span>
            <span className={styles.placeAction}>
              <span className={styles.placeActionIcon}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="#1a73e8">
                  <path d="M21.7 11.3l-9-9a1 1 0 0 0-1.4 0l-9 9a1 1 0 0 0 0 1.4l9 9a1 1 0 0 0 1.4 0l9-9a1 1 0 0 0 0-1.4zM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5z" />
                </svg>
              </span>
              Directions
            </span>
          </span>
        </div>
        {["2.1", "3.4"].map((miles) => (
          <div key={miles} className={`${styles.place} ${styles.faded}`}>
            <span className={styles.placeInfo}>
              <span className={styles.placeName}>Competitor</span>
              <span className={styles.placeLine}>
                [rating] <span className={styles.stars}>★★★★</span> ([reviews]) · [Service]
              </span>
              <span className={styles.placeLine}>{miles} mi · [Their City]</span>
            </span>
          </div>
        ))}
      </div>

      <span className={styles.morePill}>
        More places
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="#5f6368">
          <path d="M12 4l-1.4 1.4 5.6 5.6H4v2h12.2l-5.6 5.6L12 20l8-8z" />
        </svg>
      </span>
    </>
  );
}

function AiResults() {
  return (
    <>
      <div className={styles.aiBox}>
        <span className={styles.aiHeading}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="#5f6368">
            <path d="M12 2c.6 4.9 5.1 9.4 10 10-4.9.6-9.4 5.1-10 10-.6-4.9-5.1-9.4-10-10 4.9-.6 9.4-5.1 10-10z" />
          </svg>
          AI Overview
        </span>
        <span className={styles.aiText}>
          For [service] in [your city],{" "}
          <span className={styles.aiMark}>
            <b>Your Business</b> is a frequently recommended option
          </span>
          , known for clear pricing and fast response times.
        </span>
        <span className={styles.aiSubhead}>Why it stands out</span>
        <ul className={styles.aiList}>
          <li>
            <b>Services:</b> Offers [what you offer], with pricing listed up front.
          </li>
          <li>
            <b>Service area:</b> Serves [your area] and is open [your hours].
          </li>
          <li>
            <b>Reviews:</b> Customers mention [what people like about you].
          </li>
        </ul>
        <div className={styles.aiSources}>
          <span className={`${styles.aiSource} ${styles.highlight}`}>
            <span className={styles.aiSourceTitle}>[Service] in [Your City] | Your Business</span>
            <span className={styles.aiSourceSite}>
              <SiteIcon small />
              Your Business
            </span>
          </span>
          <span className={styles.aiSource}>
            <span className={styles.aiSourceTitle}>Best [service] near [your city]</span>
            <span className={styles.aiSourceSite}>
              <SiteIcon small plain letter="D" />
              Directory Site
            </span>
          </span>
          <span className={styles.aiSource}>
            <span className={styles.aiSourceTitle}>[Service] reviews and ratings</span>
            <span className={styles.aiSourceSite}>
              <SiteIcon small plain letter="R" />
              Review Site
            </span>
          </span>
        </div>
        <span className={styles.morePill}>
          Show more
          <Chevron />
        </span>
        <span className={styles.aiFoot}>AI responses may include mistakes.</span>
      </div>
      <div className={`${styles.result} ${styles.faded}`}>
        <Source name="Competitor" url="https://competitor.com" letter="C" plain />
        <span className={styles.title}>The Regular Results Start Down Here</span>
        <span className={styles.snippet}>Most people have their answer before they scroll this far.</span>
      </div>
    </>
  );
}

function AdResults() {
  return (
    <>
      <div className={`${styles.result} ${styles.highlight}`}>
        <span className={styles.sponsored}>Sponsored</span>
        <Source name="Your Business" url="https://www.yourbusiness.com › book" />
        <span className={styles.title}>[Service] in [Your City] | Book Today</span>
        <span className={styles.snippet}>
          Ad copy written around what the customer just searched, pointing to a landing page built to turn the click
          into a call.
        </span>
        <span className={styles.adLinks}>
          {["Get a Quote", "Call Now", "Service Areas", "Reviews"].map((link) => (
            <span key={link}>{link}</span>
          ))}
        </span>
      </div>
      <div className={`${styles.result} ${styles.faded}`}>
        <span className={styles.sponsored}>Sponsored</span>
        <Source name="Competitor" url="https://www.competitor.com" letter="C" plain />
        <span className={styles.title}>A Competitor Paying to Be Here Too</span>
      </div>
      <div className={`${styles.result} ${styles.faded}`}>
        <Source name="Another Site" url="https://another-site.com" letter="A" plain />
        <span className={styles.title}>The Free Results Start Down Here</span>
      </div>
    </>
  );
}

const RESULTS = {
  organic: OrganicResults,
  map: MapResults,
  ai: AiResults,
  ad: AdResults,
};

function SearchSimulator() {
  const [activeKey, setActiveKey] = useState("organic");
  const active = tabs.find((tab) => tab.key === activeKey);
  const Results = RESULTS[activeKey];

  return (
    <section id="search" className={styles.section} aria-labelledby="search-title">
      <SectionHeading eyebrow="03 / SEARCH" title="Four Ways a Customer Finds You" titleId="search-title">
        One search, four places your business can show up. I work on all of them. Tap each one to see what it looks
        like and what it takes.
      </SectionHeading>

      {/* Tabs */}
      <div role="group" aria-label="Search result type" className={styles.tabs}>
        {tabs.map((tab, i) => (
          <button
            key={tab.key}
            type="button"
            aria-pressed={tab.key === activeKey}
            onClick={() => setActiveKey(tab.key)}
            className={tab.key === activeKey ? `${styles.tab} ${styles.tabActive} glow-wave` : styles.tab}
          >
            <span className={styles.tabNum} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className={styles.tabLabel}>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className={styles.columns}>
        {/* The results page */}
        <div className={styles.page}>
          <div className={styles.pageTop}>
            <div className={styles.searchRow}>
              <span className={styles.pageLogo}>search</span>
              <div className={styles.searchBox}>
                <span className={styles.query}>[your service] near me</span>
                <span className={styles.searchIcons} aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="#70757a">
                    <path d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" />
                  </svg>
                  <span className={styles.searchDivider} />
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="#5f6368">
                    <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12z" />
                  </svg>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5f6368" strokeWidth="2">
                    <path d="M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a73e8" strokeWidth="2.4" strokeLinecap="round">
                    <circle cx="10.5" cy="10.5" r="6.5" />
                    <path d="M15.5 15.5L20 20" />
                  </svg>
                </span>
              </div>
            </div>
            <div className={styles.pageTabs}>
              {["AI Mode", "All", "Images", "Videos", "Shopping", "News", "Maps", "More"].map((tab) => (
                <span key={tab} className={tab === "All" ? `${styles.pageTab} ${styles.pageTabActive}` : styles.pageTab}>
                  {tab}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.pageBody}>
            <Results />
          </div>
        </div>

        {/* What it takes */}
        <div className={styles.takes}>
          <span className={styles.takesLabel}>WHAT IT TAKES</span>
          <h3 className={styles.takesTitle}>{active.title}</h3>
          <p className={styles.takesBody}>{active.body}</p>
          <div className={styles.chips}>
            {active.tools.map((tool) => (
              <span key={tool} className={styles.chip}>
                {tool}
              </span>
            ))}
          </div>
          {active.stat && (
            <div className={styles.stat}>
              <span className={styles.statNum}>{active.stat.num}</span>
              <span className={styles.statLabel}>{active.stat.label}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default SearchSimulator;
