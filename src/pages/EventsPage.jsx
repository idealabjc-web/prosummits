import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Footer from "../components/Footer";
import EventCard from "../components/EventCard";
import CalendlyModal, { openCalendlyWidget } from "../components/CalendlyModal";
import { client, urlFor } from "../lib/sanity";
import { partitionUpcomingAndPastEvents } from "../lib/utils";
import {
  mergeWithPodcastEvents,
  interleavePodcastEvents,
  matchesEventSearch,
  isPodcastEvent,
} from "../data/podcastEvents";
import { PortableText } from "@portabletext/react";
import { motion, AnimatePresence } from "framer-motion";
import "../styles/pages.css";
import "../styles/Events.css";

/**
 * EventsPage
 * Dedicated Conferences & Events page with:
 * - 4-column desktop grid with uniform card heights
 * - 4 Dr P Podcast Series cards interleaved (max 1 per 4-card row, column 2)
 * - Search supporting "podcast", "dr p", "drp", titles, cities, and themes
 * - Automatic Past Conferences detection by end date into a bottom section
 */
export default function EventsPage() {
  const [allEvents, setAllEvents] = useState([]);
  const [eventYears, setEventYears] = useState([]);
  const [activeYear, setActiveYear] = useState(null); // null = All, "2026", "2027", or "podcast"
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [calendlyFallback, setCalendlyFallback] = useState(null);
  const [searchParams] = useSearchParams();
  const eventsGridRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    const fetchContent = async () => {
      try {
        const [eventsData, yearsData] = await Promise.all([
          client.fetch(`*[_type == "event"]{ ..., slug, eventYear-> }`),
          client.fetch(
            `*[_type == "eventYear"]{..., events[]->} | order(year asc)`
          ),
        ]);

        // Merge any manual events listed on eventYear docs without duplicating by _id
        const byId = new Map();
        for (const ev of eventsData || []) {
          if (ev?._id) byId.set(ev._id, ev);
        }
        for (const yr of yearsData || []) {
          for (const ev of yr?.events || []) {
            if (ev?._id && !byId.has(ev._id)) {
              byId.set(ev._id, { ...ev, eventYear: ev.eventYear || { year: yr.year } });
            } else if (ev?._id && !byId.get(ev._id)?.eventYear?.year) {
              byId.set(ev._id, {
                ...byId.get(ev._id),
                eventYear: { year: yr.year },
              });
            }
          }
        }

        const merged = mergeWithPodcastEvents(Array.from(byId.values()));
        setAllEvents(merged);
        setEventYears(yearsData || []);
      } catch (err) {
        console.error("Error fetching content:", err);
        setAllEvents(mergeWithPodcastEvents([]));
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  // Handle URL year parameter and auto-scroll
  useEffect(() => {
    const yearParam = searchParams.get("year");
    if (yearParam && !loading && eventYears.length > 0) {
      setActiveYear(yearParam);
      setTimeout(() => {
        eventsGridRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 300);
    }
  }, [searchParams, loading, eventYears]);

  const handleYearClick = (year) => {
    const isClosing = activeYear === year;
    setActiveYear(isClosing ? null : year);

    if (!isClosing) {
      setTimeout(() => {
        eventsGridRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  };

  const handleScheduleCall = useCallback((url, title) => {
    const opened = openCalendlyWidget(url);
    if (!opened) {
      setCalendlyFallback({ url, title });
    }
  }, []);

  const activeYearDoc = useMemo(
    () =>
      activeYear && activeYear !== "podcast"
        ? eventYears.find((y) => y.year === activeYear) || null
        : null,
    [eventYears, activeYear]
  );

  // Partition into Upcoming vs Past (automatically detected from each event's end date)
  const { upcomingEvents, pastEvents } = useMemo(() => {
    const { upcoming, past } = partitionUpcomingAndPastEvents(allEvents);

    const filterList = (list) => {
      return list.filter((ev) => {
        // Year / Category filter
        if (activeYear === "podcast") {
          if (!isPodcastEvent(ev)) return false;
        } else if (activeYear) {
          const evYear = String(ev.eventYear?.year || "");
          const dateStr = String(ev.date || "");
          const inManualYear = Boolean(
            activeYearDoc?.events?.some((me) => me?._id === ev._id)
          );
          if (
            evYear !== activeYear &&
            !dateStr.includes(activeYear) &&
            !inManualYear
          ) {
            return false;
          }
        }

        // Search filter (matches "podcast", "dr p", "drp", titles, cities, themes, etc.)
        return matchesEventSearch(ev, searchQuery);
      });
    };

    const filteredUpcoming = filterList(upcoming);
    const filteredPast = filterList(past);

    return {
      // Interleave podcasts (max 1 per 4-card row, column 2) even when filters/search are active
      upcomingEvents: interleavePodcastEvents(filteredUpcoming, 4),
      pastEvents: filteredPast,
    };
  }, [allEvents, activeYear, activeYearDoc, searchQuery]);

  const totalUpcomingCount = useMemo(
    () => partitionUpcomingAndPastEvents(allEvents).upcoming.length,
    [allEvents]
  );

  const stats = [
    {
      n: totalUpcomingCount > 0 ? `${totalUpcomingCount}+` : "24+",
      l: "Upcoming Events",
      c: "#F9C515",
      icon: "📅",
    },
    { n: "20+", l: "Conference Themes", c: "#7B2FBE", icon: "🎯" },
    { n: "4", l: "Global Cities", c: "#00A79D", icon: "🌍" },
  ];

  return (
    <div className="page-fade">
      {/* Hero */}
      <section className="page-hero">
        <Link to="/" className="page-hero-back">
          ← Back to Home
        </Link>
        <span className="page-hero-tag" style={{ color: "#F47B20" }}>
          Conference Calendar 2026–2027
        </span>
        <h1>
          Upcoming
          <br />
          <em>Events &amp; Conferences</em>
        </h1>
        <p className="page-hero-desc">
          Explore our full calendar of world-class hybrid conferences and Dr P
          Podcast Series across Women&apos;s Rights, Mental Health, Cancer
          Research, AI, Entrepreneurship, and Autism Sciences.
        </p>
        <div className="scroll-indicator">
          <div className="mouse">
            <div className="wheel"></div>
          </div>
          <span className="scroll-text">Explore Calendar</span>
        </div>
      </section>

      <div className="page-content events-page-content">
        {/* Stats Bar */}
        <div className="ev-stats-bar">
          {stats.map((s, i) => (
            <div key={i} className="ev-stat-item">
              <span className="ev-stat-icon">{s.icon}</span>
              <span className="ev-stat-num" style={{ color: s.c }}>
                {s.n}
              </span>
              <span className="ev-stat-label">{s.l}</span>
            </div>
          ))}
        </div>

        {/* Yearly Summits Section */}
        {!loading && eventYears.length > 0 && (
          <section className="yearly-summits">
            <div className="sec-head ctr" style={{ marginBottom: 40 }}>
              <span className="section-tag" style={{ color: "#7B2FBE" }}>
                Conference Series
              </span>
              <h2 className="section-title">
                Global <em style={{ color: "#7B2FBE" }}>Yearly Summits</em>
              </h2>
            </div>
            <div className="year-grid">
              {eventYears.map((y) => (
                <div
                  key={y._id}
                  className={`year-card ${activeYear === y.year ? "active" : ""}`}
                  onClick={() => handleYearClick(y.year)}
                  style={{
                    "--accent": y.accentColor || "#F47B20",
                    cursor: "pointer",
                  }}
                >
                  <div className="year-img">
                    <img
                      src={
                        y.image
                          ? urlFor(y.image).width(800).url()
                          : "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80"
                      }
                      alt={y.title}
                    />
                    <div className="year-overlay">
                      <div className="year-badge">Series {y.year}</div>
                      <div className="year-info">
                        <span className="year-subtitle">{y.subtitle}</span>
                        <h3>{y.title}</h3>
                        <p>{y.description}</p>
                        <div className="year-btn">
                          {activeYear === y.year
                            ? "Show All Years"
                            : `View ${y.year} Events →`}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Upcoming Conferences Calendar */}
        <section
          ref={eventsGridRef}
          className="filtered-events page-fade-in"
          style={{ marginTop: 40 }}
        >
          <div className="sec-head ctr" style={{ marginBottom: 32 }}>
            <span
              className="section-tag"
              style={{
                color: activeYearDoc?.accentColor || "#F47B20",
              }}
            >
              {activeYear === "podcast"
                ? "Dr P Podcast Series"
                : activeYear
                  ? `${activeYear} Calendar`
                  : "Upcoming Calendar"}
            </span>
            <h2 className="section-title">
              {activeYear === "podcast" ? (
                <>
                  Dr P <em style={{ color: "#F47B20" }}>Podcast Series</em>
                </>
              ) : activeYear ? (
                <>
                  {activeYear}{" "}
                  <em style={{ color: activeYearDoc?.accentColor || "#F47B20" }}>
                    Conferences
                  </em>
                </>
              ) : (
                <>
                  Upcoming <em style={{ color: "#F47B20" }}>Conferences</em>
                </>
              )}
            </h2>
          </div>

          {/* Year About Section (when a specific year is selected) */}
          <AnimatePresence mode="wait">
            {activeYearDoc?.about && (
              <motion.div
                key={activeYear}
                className="year-about-section"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.5 }}
              >
                <div className="year-about-decoration" />
                <div className="year-about-split">
                  <div className="year-about-text">
                    <PortableText value={activeYearDoc.about} />
                  </div>
                  <div className="year-about-media">
                    <img
                      src={
                        activeYearDoc.aboutImage
                          ? urlFor(activeYearDoc.aboutImage).width(600).url()
                          : "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80"
                      }
                      alt="Series Overview"
                      className="year-about-img"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Year Themes Section */}
          {activeYearDoc?.themes?.length > 0 && (
            <motion.div
              className="year-themes-section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="year-themes-header">
                <h3 className="year-themes-title">Conference Themes</h3>
                <p className="year-themes-sub">
                  Key focus areas for {activeYear}
                </p>
              </div>
              <div className="year-themes-grid">
                {activeYearDoc.themes.map((theme, i) => (
                  <motion.div
                    key={i}
                    className="year-theme-card"
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    viewport={{ once: true }}
                  >
                    <span className="year-theme-icon">
                      {theme.icon || "🎯"}
                    </span>
                    <h4 className="year-theme-name">{theme.title}</h4>
                    {theme.description && (
                      <p className="year-theme-desc">{theme.description}</p>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Search & Filter Controls */}
          <div className="ev-controls">
            <div className="ev-search-wrap">
              <span className="ev-search-icon" aria-hidden="true">
                🔍
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Search conferences, cities, themes, or "podcast" / "Dr P"...'
                className="ev-search-input"
                aria-label="Search conferences and podcasts"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="ev-search-clear"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="ev-filter-pills" role="tablist" aria-label="Filter events">
              <button
                type="button"
                className={`ev-filter-pill ${activeYear === null ? "active" : ""}`}
                onClick={() => setActiveYear(null)}
              >
                All Upcoming
              </button>
              {eventYears.map((y) => (
                <button
                  key={y._id}
                  type="button"
                  className={`ev-filter-pill ${activeYear === y.year ? "active" : ""}`}
                  onClick={() => setActiveYear(y.year)}
                >
                  {y.year}
                </button>
              ))}
              <button
                type="button"
                className={`ev-filter-pill ${activeYear === "podcast" ? "active" : ""}`}
                onClick={() => setActiveYear("podcast")}
              >
                🎙️ Dr P Podcast
              </button>
            </div>
          </div>

          {loading ? (
            <div
              className="loading-state"
              style={{
                textAlign: "center",
                padding: "60px 0",
                color: "rgba(255,255,255,.4)",
              }}
            >
              Loading conferences...
            </div>
          ) : upcomingEvents.length > 0 ? (
            <div className="ev-grid">
              {upcomingEvents.map((e, i) => (
                <EventCard
                  key={e._id || i}
                  event={e}
                  onScheduleCall={handleScheduleCall}
                />
              ))}
            </div>
          ) : (
            <div
              style={{
                textAlign: "center",
                padding: "60px 24px",
                background: "rgba(255,255,255,0.03)",
                borderRadius: "16px",
                border: "1px dashed rgba(255,255,255,0.12)",
              }}
            >
              <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "1.05rem" }}>
                No upcoming events matched your current filter.
              </p>
              {(searchQuery || activeYear) && (
                <button
                  type="button"
                  className="btn-o"
                  style={{ marginTop: 18, padding: "10px 22px", fontSize: ".75rem" }}
                  onClick={() => {
                    setSearchQuery("");
                    setActiveYear(null);
                  }}
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </section>

        {/* Themes Section */}
        <div className="sec-head ctr" style={{ marginTop: 80, marginBottom: 40 }}>
          <span className="section-tag" style={{ color: "#7B2FBE" }}>
            Conference Themes
          </span>
          <h2 className="section-title">
            Six Pillars of <em style={{ color: "#7B2FBE" }}>Impact</em>
          </h2>
        </div>

        <div className="info-grid">
          {[
            {
              icon: "👩‍⚖️",
              title: "Women's Rights & Leadership",
              desc: "Advancing gender equality, women's empowerment, and leadership development through global dialogue and actionable policy.",
              color: "#E01F5C",
            },
            {
              icon: "🧠",
              title: "Mental Health & Wellness",
              desc: "Bringing together psychiatrists, psychologists, and wellness advocates to address global mental health challenges.",
              color: "#7B2FBE",
            },
            {
              icon: "🔬",
              title: "Cancer Research",
              desc: "Highlighting breakthroughs in oncology, MedTech innovation, and collaborative research across borders.",
              color: "#F47B20",
            },
            {
              icon: "🤖",
              title: "Artificial Intelligence",
              desc: "Exploring the future of AI, machine learning, and how emerging technologies will reshape industries globally.",
              color: "#2D73BE",
            },
            {
              icon: "💡",
              title: "Entrepreneurship & Innovation",
              desc: "Empowering startup founders, business leaders, and innovators with the knowledge and connections to scale.",
              color: "#F9C515",
            },
            {
              icon: "🧩",
              title: "Autism & Behavioural Sciences",
              desc: "Creating inclusive platforms for researchers, educators, and families to advance understanding and support systems.",
              color: "#6DBE45",
            },
          ].map((t, i) => (
            <div
              key={i}
              className="info-card"
              style={{ borderColor: t.color + "33" }}
              onMouseEnter={(ev) =>
                (ev.currentTarget.style.borderColor = t.color + "88")
              }
              onMouseLeave={(ev) =>
                (ev.currentTarget.style.borderColor = t.color + "33")
              }
            >
              <span className="info-card-icon">{t.icon}</span>
              <h3>{t.title}</h3>
              <p>{t.desc}</p>
            </div>
          ))}
        </div>

        {/* Past Conferences Section (automatically detected from each event's end date) */}
        {!loading && pastEvents.length > 0 && (
          <section className="past-events-section" id="past-conferences">
            <div className="sec-head ctr" style={{ marginBottom: 40 }}>
              <span
                className="section-tag"
                style={{ color: "rgba(203, 213, 225, 0.8)" }}
              >
                Completed Archive
              </span>
              <h2 className="section-title">
                Past <em style={{ color: "#94A3B8" }}>Conferences</em>
              </h2>
              <p className="section-desc">
                Explore highlights from our recently concluded global summits
                and conferences.
              </p>
            </div>

            <div className="ev-grid">
              {pastEvents.map((e, i) => (
                <EventCard
                  key={e._id || i}
                  event={e}
                  isPast
                  onScheduleCall={handleScheduleCall}
                />
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        <div style={{ textAlign: "center", marginTop: 56 }}>
          <Link to="/about" className="btn-g" style={{ marginRight: 14 }}>
            About ProSummits
          </Link>
          <Link to="/contact" className="btn-o">
            Contact Support
          </Link>
        </div>
      </div>

      <CalendlyModal
        url={calendlyFallback?.url}
        title={calendlyFallback?.title}
        onClose={() => setCalendlyFallback(null)}
      />

      <Footer />
    </div>
  );
}
