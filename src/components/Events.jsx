import { useRef, useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useFadeUp } from "../hooks/useFadeUp";
import { client } from "../lib/sanity";
import { partitionUpcomingAndPastEvents } from "../lib/utils";
import {
  mergeWithPodcastEvents,
  interleavePodcastEvents,
} from "../data/podcastEvents";
import EventCard from "./EventCard";
import CalendlyModal, { openCalendlyWidget } from "./CalendlyModal";
import "../styles/Events.css";

/**
 * Events
 * Displays the upcoming conferences 4-column grid on the homepage,
 * interleaved with the 4 Dr P Podcast Series cards (max 1 per row, column 2).
 */
export default function Events() {
  const [events, setEvents] = useState([]);
  const [calendlyFallback, setCalendlyFallback] = useState(null);
  const ref = useRef(null);
  useFadeUp(ref);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await client.fetch(
          `*[_type == "event"]{ ..., slug, eventYear-> }`
        );
        const merged = mergeWithPodcastEvents(data);
        const { upcoming } = partitionUpcomingAndPastEvents(merged);
        const interleaved = interleavePodcastEvents(upcoming, 4);
        // 4 full desktop rows (16 cards) so all 4 Dr P Podcast cards appear cleanly interleaved
        setEvents(interleaved.slice(0, 16));
      } catch (err) {
        console.error("Error fetching events:", err);
        const { upcoming } = partitionUpcomingAndPastEvents(
          mergeWithPodcastEvents([])
        );
        setEvents(interleavePodcastEvents(upcoming, 4));
      }
    };
    fetchEvents();
  }, []);

  const handleScheduleCall = useCallback((url, title) => {
    const opened = openCalendlyWidget(url);
    if (!opened) {
      setCalendlyFallback({ url, title });
    }
  }, []);

  return (
    <section id="events" ref={ref}>
      <div className="wrap" style={{ maxWidth: "1320px" }}>
        <div className="sec-head">
          <span className="section-tag" style={{ color: "#F47B20" }}>
            Upcoming Popular Events
          </span>
          <h2 className="section-title">
            Our 2026–2027<br />
            <em style={{ color: "#F47B20" }}>Conference Calendar</em>
          </h2>
          <p className="section-desc">
            Explore our world-class hybrid conferences and Dr P Podcast Series.
            All fully accessible online via our hybrid platform.
          </p>
        </div>

        <div className="ev-grid">
          {events.map((e, i) => (
            <EventCard
              key={e._id || i}
              event={e}
              className="fu"
              onScheduleCall={handleScheduleCall}
            />
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: "40px" }}>
          <Link to="/events" className="btn-o">
            View All Upcoming Events →
          </Link>
        </div>
      </div>

      <CalendlyModal
        url={calendlyFallback?.url}
        title={calendlyFallback?.title}
        onClose={() => setCalendlyFallback(null)}
      />
    </section>
  );
}
