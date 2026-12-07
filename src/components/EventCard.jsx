import { Link } from "react-router-dom";
import { urlFor } from "../lib/sanity";
import {
  DEFAULT_PODCAST_CALENDLY_URL,
  DEFAULT_PODCAST_EVENT_URL,
  isPodcastEvent,
} from "../data/podcastEvents";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80";

/**
 * EventCard
 * Shared conference & Dr P Podcast Series card used across the Homepage and EventsPage.
 * Keeps uniform row heights, full-width pill "View Details" button on every card,
 * subtle ProSummits primary accent highlight on podcast cards, and on-page Calendly trigger.
 */
export default function EventCard({
  event,
  isPast = false,
  onScheduleCall,
  className = "",
}) {
  const podcast = isPodcastEvent(event);

  // Always default podcast external & Calendly URLs inside the card component
  // so the booking button never disappears if data fields are edited.
  const externalUrl = podcast
    ? event.externalUrl || DEFAULT_PODCAST_EVENT_URL
    : event.externalUrl || null;
  const calendlyUrl = podcast
    ? event.calendlyUrl || DEFAULT_PODCAST_CALENDLY_URL
    : null;

  const internalHref = `/events/${event.slug?.current || event._id}`;

  const imageSrc = event.image
    ? urlFor(event.image).width(600).url()
    : event.legacyImageUrl || event.coverImage || FALLBACK_IMAGE;

  const locationLabel = event.loc || event.location || "Global & Virtual";
  const badgeText = isPast
    ? "Past Conference"
    : podcast
      ? "PODCAST"
      : event.badge || "Upcoming";
  const typeText = isPast ? "Completed" : event.type || "🌍 Hybrid";

  const cardClasses = [
    "ev-card",
    podcast ? "ev-card--podcast" : "",
    isPast ? "ev-card--past" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const thumbContent = (
    <div className="ev-thumb">
      <img src={imageSrc} alt={event.title} loading="lazy" />
      <div className="ev-shade" />
      <div
        className={`ev-badge ${podcast && !isPast ? "ev-badge--podcast" : ""} ${
          isPast ? "ev-badge--past" : ""
        }`}
        style={
          !isPast && !podcast
            ? { background: event.bdColor || "#7B2FBE" }
            : undefined
        }
      >
        {badgeText}
      </div>
      <div className={`ev-type ${isPast ? "ev-type--completed" : ""}`}>
        {typeText}
      </div>
    </div>
  );

  const handleScheduleClick = (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    onScheduleCall?.(calendlyUrl, event.title);
  };

  return (
    <article className={cardClasses}>
      {externalUrl ? (
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ev-card-link-wrap"
          aria-label={event.title}
        >
          {thumbContent}
        </a>
      ) : (
        <Link
          to={internalHref}
          className="ev-card-link-wrap"
          aria-label={event.title}
        >
          {thumbContent}
        </Link>
      )}

      <div className="ev-body">
        {externalUrl ? (
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ev-title-link"
          >
            <h3 className="ev-title" title={event.title}>
              {event.title}
            </h3>
          </a>
        ) : (
          <Link to={internalHref} className="ev-title-link">
            <h3 className="ev-title" title={event.title}>
              {event.title}
            </h3>
          </Link>
        )}

        <div className="ev-meta">
          <div
            className="ev-date"
            style={{
              color: isPast
                ? "rgba(255, 255, 255, 0.55)"
                : podcast
                  ? "#F47B20"
                  : event.dateColor || "#F9C515",
            }}
          >
            <span aria-hidden="true">📅</span>
            <span>{event.date}</span>
          </div>
          <div className="ev-loc-pill" title={locationLabel}>
            <span aria-hidden="true">📍</span>
            <span>{locationLabel}</span>
          </div>
        </div>

        <div className="ev-foot">
          {podcast && (
            <button
              type="button"
              className="ev-btn-schedule"
              onClick={handleScheduleClick}
            >
              Schedule a Call Now
            </button>
          )}

          {externalUrl ? (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ev-btn-details"
            >
              View Details →
            </a>
          ) : (
            <Link to={internalHref} className="ev-btn-details">
              View Details →
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
