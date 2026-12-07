import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const monthNames = {
  january: 0, jan: 0,
  february: 1, feb: 1,
  march: 2, mar: 2,
  april: 3, apr: 3,
  may: 4,
  june: 5, jun: 5,
  july: 6, jul: 6,
  august: 7, aug: 7,
  september: 8, sep: 8, sept: 8,
  october: 9, oct: 9,
  november: 10, nov: 10,
  december: 11, dec: 11,
};

function parseSingleDatePart(part, yearFallback) {
  if (!part || typeof part !== "string") return null;
  const str = part.trim();

  // Format: "10 Feb 2027" or "10 February 2027"
  const dmy = str.match(/^(\d{1,2})\s+([a-zA-Z]+)(?:,?\s*(\d{4}))?$/);
  if (dmy) {
    const day = parseInt(dmy[1], 10);
    const month = monthNames[dmy[2].toLowerCase()];
    const yearStr = dmy[3] || (yearFallback ? String(yearFallback) : null);
    if (month !== undefined && !isNaN(day) && yearStr) {
      return new Date(parseInt(yearStr, 10), month, day);
    }
  }

  // Format: "February 10, 2027" or "Feb 10 2027"
  const mdy = str.match(/^([a-zA-Z]+)\s+(\d{1,2})(?:,?\s*(\d{4}))?$/);
  if (mdy) {
    const month = monthNames[mdy[1].toLowerCase()];
    const day = parseInt(mdy[2], 10);
    const yearStr = mdy[3] || (yearFallback ? String(yearFallback) : null);
    if (month !== undefined && !isNaN(day) && yearStr) {
      return new Date(parseInt(yearStr, 10), month, day);
    }
  }

  // Format: "2027-02-10"
  const iso = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) {
    return new Date(
      parseInt(iso[1], 10),
      parseInt(iso[2], 10) - 1,
      parseInt(iso[3], 10)
    );
  }

  return null;
}

/**
 * Extracts both start and end Date objects from an event date string.
 * Supports:
 * - "10 Feb 2027 - 11 Feb 2027"
 * - "September 08–10, 2027"
 * - "March 08-09, 2027"
 * - "Nov 28–29, 2025"
 * - "Oct 30 - Nov 2, 2026"
 * - "2026-07-20"
 */
export function parseEventDateRange(dateStr, yearFallback) {
  if (!dateStr || typeof dateStr !== "string") {
    return { start: null, end: null };
  }

  const str = dateStr.trim();
  const explicitYear = str.match(/\b(20\d\d)\b/g);
  const fallbackYear = explicitYear?.[explicitYear.length - 1] || (yearFallback ? String(yearFallback) : null);

  // Case 1: Two full dates separated by a dash, e.g. "10 Feb 2027 - 11 Feb 2027" or "Oct 30 - Nov 2, 2026"
  const rangeParts = str.split(/\s+[-–—]\s+/);
  if (rangeParts.length === 2) {
    const startPartYear = rangeParts[0].match(/\b(20\d\d)\b/)?.[1] || fallbackYear;
    const endPartYear = rangeParts[1].match(/\b(20\d\d)\b/)?.[1] || fallbackYear;
    const startDate = parseSingleDatePart(rangeParts[0], startPartYear);
    const endDate = parseSingleDatePart(rangeParts[1], endPartYear);
    if (startDate && endDate) {
      return { start: startDate, end: endDate };
    }
  }

  // Case 2: Month Day1-Day2, Year e.g. "September 08–10, 2027" or "March 08-09, 2027"
  const mdyRange = str.match(
    /([a-zA-Z]+)\s+(\d{1,2})\s*[-–—]\s*(\d{1,2})(?:,?\s*(\d{4}))?/
  );
  if (mdyRange) {
    const month = monthNames[mdyRange[1].toLowerCase()];
    const startDay = parseInt(mdyRange[2], 10);
    const endDay = parseInt(mdyRange[3], 10);
    const yearStr = mdyRange[4] || fallbackYear;
    if (month !== undefined && !isNaN(startDay) && !isNaN(endDay) && yearStr) {
      const yr = parseInt(yearStr, 10);
      return {
        start: new Date(yr, month, startDay),
        end: new Date(yr, month, endDay),
      };
    }
  }

  // Case 3: Day1-Day2 Month Year e.g. "10-11 Feb 2027"
  const dmyRange = str.match(
    /(\d{1,2})\s*[-–—]\s*(\d{1,2})\s+([a-zA-Z]+)(?:,?\s*(\d{4}))?/
  );
  if (dmyRange) {
    const startDay = parseInt(dmyRange[1], 10);
    const endDay = parseInt(dmyRange[2], 10);
    const month = monthNames[dmyRange[3].toLowerCase()];
    const yearStr = dmyRange[4] || fallbackYear;
    if (month !== undefined && !isNaN(startDay) && !isNaN(endDay) && yearStr) {
      const yr = parseInt(yearStr, 10);
      return {
        start: new Date(yr, month, startDay),
        end: new Date(yr, month, endDay),
      };
    }
  }

  // Case 4: Single date
  const single = parseSingleDatePart(str, fallbackYear);
  if (single) {
    return { start: single, end: single };
  }

  // Case 5: Direct JS Date.parse fallback
  const cleaned = str.replace(/\b(\d+)\s*[-–—]\s*\d+\b/, "$1");
  const parsedTs = Date.parse(cleaned);
  if (!isNaN(parsedTs)) {
    const d = new Date(parsedTs);
    return { start: d, end: d };
  }

  // Case 6: Year-only fallback
  if (fallbackYear) {
    const yr = parseInt(fallbackYear, 10);
    return {
      start: new Date(yr, 0, 1),
      end: new Date(yr, 11, 31),
    };
  }

  return { start: null, end: null };
}

/**
 * Parses an event's start date into a timestamp for chronological sorting.
 */
export function parseEventDate(dateStr, yearFallback) {
  const { start } = parseEventDateRange(dateStr, yearFallback);
  return start ? start.getTime() : Infinity;
}

/**
 * Parses an event's end date (end of local day 23:59:59.999) into a timestamp.
 */
export function parseEventEndDate(dateStr, yearFallback) {
  const { end } = parseEventDateRange(dateStr, yearFallback);
  if (!end) return Infinity;
  return new Date(
    end.getFullYear(),
    end.getMonth(),
    end.getDate(),
    23,
    59,
    59,
    999
  ).getTime();
}

/**
 * Returns true if the event's end date is strictly before today.
 */
export function isEventPast(event, referenceDate = new Date()) {
  if (!event) return false;
  const endTs = parseEventEndDate(event.date, event.eventYear?.year || event.year);
  if (!Number.isFinite(endTs)) return false;
  const startOfToday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    0,
    0,
    0,
    0
  ).getTime();
  return endTs < startOfToday;
}

/**
 * Sorts array of events in ascending order by start date.
 */
export function sortEventsByDate(events) {
  if (!Array.isArray(events)) return [];
  return [...events].sort((a, b) => {
    const tA = parseEventDate(a.date, a.eventYear?.year || a.year);
    const tB = parseEventDate(b.date, b.eventYear?.year || b.year);
    if (tA !== tB) {
      return tA - tB;
    }
    const titleA = a.title || "";
    const titleB = b.title || "";
    return titleA.localeCompare(titleB);
  });
}

/**
 * Partitions events into upcoming (ascending) and past/completed (most recent first).
 */
export function partitionUpcomingAndPastEvents(events, referenceDate = new Date()) {
  if (!Array.isArray(events)) return { upcoming: [], past: [] };
  const upcoming = [];
  const past = [];

  for (const ev of events) {
    if (isEventPast(ev, referenceDate)) {
      past.push(ev);
    } else {
      upcoming.push(ev);
    }
  }

  return {
    upcoming: sortEventsByDate(upcoming),
    past: sortEventsByDate(past).reverse(),
  };
}
