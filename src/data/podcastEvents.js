export const DEFAULT_PODCAST_EVENT_URL = "https://www.drppodcastseries.com/event";
export const DEFAULT_PODCAST_CALENDLY_URL = "https://calendly.com/drppodcasts/30min";

export const DR_P_PODCAST_EVENTS = [
  {
    _id: "drp-podcast-ai-innovation-2027",
    isPodcast: true,
    title: "Dr P Podcast Series: Unscripted Voices in AI, Innovation & Entrepreneurship",
    slug: { _type: "slug", current: "drp-podcast-ai-innovation-entrepreneurship-2027" },
    date: "10 Feb 2027 - 11 Feb 2027",
    location: "Global & Virtual",
    loc: "Global & Virtual",
    badge: "PODCAST",
    bdColor: "#F47B20",
    dateColor: "#F47B20",
    type: "💻 Virtual",
    legacyImageUrl:
      "https://images.unsplash.com/photo-1709846486154-f9172678be6f?auto=format&fit=crop&w=1200&q=80",
    externalUrl: DEFAULT_PODCAST_EVENT_URL,
    calendlyUrl: DEFAULT_PODCAST_CALENDLY_URL,
    eventYear: { year: "2027" },
    chips: ["Podcast", "AI", "Innovation", "Entrepreneurship", "Dr P"],
    searchKeywords: ["podcast", "dr p", "drp", "dr. p", "dr p podcast series", "ai", "innovation", "entrepreneurship", "virtual"],
  },
  {
    _id: "drp-podcast-mental-health-neuroscience-2027",
    isPodcast: true,
    title: "Dr P Podcast Series: Breakthroughs in Mental Health, Neuroscience & Wellbeing",
    slug: { _type: "slug", current: "drp-podcast-mental-health-neuroscience-wellbeing-2027" },
    date: "22 Apr 2027 - 23 Apr 2027",
    location: "Global & Virtual",
    loc: "Global & Virtual",
    badge: "PODCAST",
    bdColor: "#F47B20",
    dateColor: "#F47B20",
    type: "💻 Virtual",
    legacyImageUrl:
      "https://images.unsplash.com/photo-1589903308904-1010c2294adc?auto=format&fit=crop&w=1200&q=80",
    externalUrl: DEFAULT_PODCAST_EVENT_URL,
    calendlyUrl: DEFAULT_PODCAST_CALENDLY_URL,
    eventYear: { year: "2027" },
    chips: ["Podcast", "Mental Health", "Neuroscience", "Wellbeing", "Dr P"],
    searchKeywords: ["podcast", "dr p", "drp", "dr. p", "dr p podcast series", "mental health", "neuroscience", "wellbeing", "virtual"],
  },
  {
    _id: "drp-podcast-medical-science-research-2027",
    isPodcast: true,
    title: "Dr P Podcast Series: Global Leaders in Medical Science, Research & Impact",
    slug: { _type: "slug", current: "drp-podcast-medical-science-research-impact-2027" },
    date: "14 Jul 2027 - 15 Jul 2027",
    location: "Global & Virtual",
    loc: "Global & Virtual",
    badge: "PODCAST",
    bdColor: "#F47B20",
    dateColor: "#F47B20",
    type: "💻 Virtual",
    legacyImageUrl:
      "https://images.unsplash.com/photo-1709846487437-7445553bb6ed?auto=format&fit=crop&w=1200&q=80",
    externalUrl: DEFAULT_PODCAST_EVENT_URL,
    calendlyUrl: DEFAULT_PODCAST_CALENDLY_URL,
    eventYear: { year: "2027" },
    chips: ["Podcast", "Medical Science", "Research", "Impact", "Dr P"],
    searchKeywords: ["podcast", "dr p", "drp", "dr. p", "dr p podcast series", "medical science", "research", "impact", "virtual"],
  },
  {
    _id: "drp-podcast-visionary-leadership-2027",
    isPodcast: true,
    title: "Dr P Podcast Series: Visionary Leadership, Advocacy & Future Shapers",
    slug: { _type: "slug", current: "drp-podcast-visionary-leadership-advocacy-2027" },
    date: "21 Oct 2027 - 22 Oct 2027",
    location: "Global & Virtual",
    loc: "Global & Virtual",
    badge: "PODCAST",
    bdColor: "#F47B20",
    dateColor: "#F47B20",
    type: "💻 Virtual",
    legacyImageUrl:
      "https://images.unsplash.com/photo-1580280785800-23d12b76445e?auto=format&fit=crop&w=1200&q=80",
    externalUrl: DEFAULT_PODCAST_EVENT_URL,
    calendlyUrl: DEFAULT_PODCAST_CALENDLY_URL,
    eventYear: { year: "2027" },
    chips: ["Podcast", "Leadership", "Advocacy", "Future Shapers", "Dr P"],
    searchKeywords: ["podcast", "dr p", "drp", "dr. p", "dr p podcast series", "visionary leadership", "advocacy", "virtual"],
  },
];

/**
 * Identifies whether an event belongs to the Dr P Podcast Series.
 */
export function isPodcastEvent(event) {
  if (!event || typeof event !== "object") return false;
  if (event.isPodcast) return true;
  const title = String(event.title || "").toLowerCase();
  const badge = String(event.badge || "").toLowerCase();
  return (
    badge === "podcast" ||
    title.includes("dr p podcast") ||
    title.includes("dr. p podcast") ||
    title.includes("drp podcast")
  );
}

/**
 * Merges Sanity/base events with the 4 Dr P Podcast Series events without duplicates.
 */
export function mergeWithPodcastEvents(events = []) {
  const list = Array.isArray(events) ? [...events] : [];
  const existingIds = new Set(list.map((e) => e?._id).filter(Boolean));
  const existingTitles = new Set(
    list.map((e) => String(e?.title || "").trim().toLowerCase()).filter(Boolean)
  );

  for (const podcast of DR_P_PODCAST_EVENTS) {
    const titleKey = podcast.title.trim().toLowerCase();
    if (!existingIds.has(podcast._id) && !existingTitles.has(titleKey)) {
      list.push(podcast);
    }
  }

  return list;
}

/**
 * Interleaves podcast cards with regular conferences so there is at most
 * 1 podcast card per 4-card row (placed in column 2 of rows 1-4) whenever
 * regular conferences are present alongside podcasts.
 */
export function interleavePodcastEvents(events = [], columns = 4) {
  if (!Array.isArray(events) || events.length === 0) return [];

  const podcasts = events.filter(isPodcastEvent);
  const regulars = events.filter((e) => !isPodcastEvent(e));

  if (podcasts.length === 0) return regulars;
  if (regulars.length === 0) return podcasts;

  const result = [];
  let regIdx = 0;
  let podIdx = 0;
  const targetCol = Math.min(1, Math.max(0, columns - 1)); // Column 2 (0-indexed: 1)

  while (regIdx < regulars.length || podIdx < podcasts.length) {
    const row = [];
    for (let col = 0; col < columns; col++) {
      if (col === targetCol && podIdx < podcasts.length) {
        row.push(podcasts[podIdx++]);
      } else if (regIdx < regulars.length) {
        row.push(regulars[regIdx++]);
      }
    }
    if (row.length === 0 && podIdx < podcasts.length) {
      row.push(podcasts[podIdx++]);
    }
    result.push(...row);
  }

  return result;
}

/**
 * Case-insensitive event search supporting "podcast", "dr p", "drp",
 * titles, locations, dates, badges, years, and chips.
 */
export function matchesEventSearch(event, rawQuery) {
  const query = String(rawQuery || "").trim().toLowerCase();
  if (!query) return true;

  const compactQuery = query.replace(/[^a-z0-9]/g, "");
  const podcast = isPodcastEvent(event);

  const searchableText = [
    event?.title,
    event?.date,
    event?.loc,
    event?.location,
    event?.badge,
    event?.type,
    event?.eventYear?.year,
    ...(Array.isArray(event?.chips) ? event.chips : []),
    ...(Array.isArray(event?.searchKeywords) ? event.searchKeywords : []),
    podcast ? "podcast dr p drp dr. p dr p podcast series" : "",
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (searchableText.includes(query)) return true;

  const compactSearchable = searchableText.replace(/[^a-z0-9]/g, "");
  if (compactQuery && compactSearchable.includes(compactQuery)) return true;

  const tokens = query.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    return tokens.every(
      (token) =>
        searchableText.includes(token) ||
        compactSearchable.includes(token.replace(/[^a-z0-9]/g, ""))
    );
  }

  return false;
}
