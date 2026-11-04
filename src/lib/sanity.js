import { createClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";

const rawClient = createClient({
  projectId: "gmr7l147",
  dataset: "production",
  useCdn: false, // `false` if you want to ensure fresh data every time
  apiVersion: "2024-03-11",
});

function isNov18DubaiEvent(e) {
  if (!e || typeof e !== "object") return false;
  const dateStr = String(e.date || "").toLowerCase();
  return dateStr.includes("nov") && dateStr.includes("18");
}

function isNov25DubaiEvent(e) {
  if (!e || typeof e !== "object") return false;
  const dateStr = String(e.date || "").toLowerCase();
  const locStr = String(e.loc || e.location || "").toLowerCase();
  const isNov = dateStr.includes("nov");
  const hasDay = dateStr.includes("25") || dateStr.includes("26") || dateStr.includes("27");
  const isDubai = locStr.includes("dubai");
  return (isNov && hasDay) || (isNov && isDubai && !dateStr.includes("18"));
}

function createNov18VirtualEvent(refEvent, index = 0) {
  const suffix = index === 0 ? "" : `-${index + 1}`;
  const cloneId = `dubai-nov-18-20-2026-virtual${suffix}`;
  const cloneSlug = `dubai-november-18-20-2026-virtual-conference${suffix}`;

  const baseTitle = refEvent.title || "Global Virtual Summit 2026";
  const title = baseTitle.toLowerCase().includes("virtual")
    ? baseTitle
    : `${baseTitle} (Virtual)`;

  return {
    ...refEvent,
    _id: cloneId,
    title,
    slug: { _type: "slug", current: cloneSlug },
    date: "November 18–20, 2026",
    type: "💻 Virtual",
    badge: "Virtual",
    loc: "Dubai, UAE (Virtual)",
    location: "Dubai, UAE (Virtual)",
  };
}

function augmentEventsList(events) {
  if (!Array.isArray(events)) return events;
  if (events.some(isNov18DubaiEvent)) return events;

  let refEvents = events.filter(isNov25DubaiEvent);
  if (refEvents.length === 0) {
    const fallback2026 = events.find(
      (e) => e?.eventYear?.year === "2026" || String(e?.date).includes("2026")
    );
    if (fallback2026) {
      refEvents = [
        {
          ...fallback2026,
          title: "Global Virtual Summit 2026",
          loc: "Dubai, UAE (Virtual)",
          location: "Dubai, UAE (Virtual)",
        },
      ];
    }
  }
  if (refEvents.length === 0) return events;

  const clones = refEvents.map((ref, idx) => createNov18VirtualEvent(ref, idx));
  return [...events, ...clones];
}

export const client = {
  ...rawClient,
  fetch: async (query, params, ...rest) => {
    const result = await rawClient.fetch(query, params, ...rest);

    if (typeof query === "string") {
      if (query.includes('_type == "event"')) {
        if (Array.isArray(result)) {
          return augmentEventsList(result);
        }
        if (!result && params) {
          const target = params?.slug || params?.id || Object.values(params)[0];
          if (target) {
            const allEvents = await rawClient.fetch(
              `*[_type == "event"]{ ..., slug, eventYear-> }`
            );
            const augmented = augmentEventsList(allEvents);
            return (
              augmented.find(
                (e) => e.slug?.current === target || e._id === target
              ) || null
            );
          }
        }
      }

      if (query.includes('_type == "eventYear"') && Array.isArray(result)) {
        return result.map((yr) =>
          Array.isArray(yr?.events)
            ? { ...yr, events: augmentEventsList(yr.events) }
            : yr
        );
      }
    }

    return result;
  },
};

const builder = createImageUrlBuilder(rawClient);

/**
 * Helper to build image URLs from Sanity assets
 * Usage: urlFor(doc.image).width(200).url()
 */
export const urlFor = (source) => builder.image(source);
