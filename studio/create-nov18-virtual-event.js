const { createClient } = require('@sanity/client');
const fs = require('fs');
const path = require('path');

const projectId = 'gmr7l147';
const dataset = 'production';
const apiVersion = '2024-03-11';
const token = process.env.SANITY_AUTH_TOKEN || process.env.SANITY_API_TOKEN || process.argv[2];

const readClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false
});

async function main() {
  console.log("Fetching reference event from Sanity...");
  const refEvent = await readClient.fetch(
    `*[_type == "event" && date match "November 25*" && (location match "Dubai*" || loc match "Dubai*")][0]`
  );

  if (!refEvent) {
    console.error("Could not find the November 25-27 Dubai reference event in Sanity.");
    process.exit(1);
  }

  console.log(`Found reference event: "${refEvent.title}" (${refEvent._id})`);

  // Generate the new virtual event document
  const newEventId = "dubai-nov-18-20-2026-virtual";
  const newSlug = "dubai-november-18-20-2026-virtual-conference";

  const newEventDoc = {
    _id: newEventId,
    _type: "event",
    title: refEvent.title?.includes("Virtual") ? refEvent.title : `${refEvent.title} (Virtual)`,
    slug: {
      _type: "slug",
      current: newSlug
    },
    date: "November 18-20, 2026",
    location: "Dubai, UAE (Virtual)",
    type: "💻 Online",
    badge: "Virtual",
    bdColor: "#7B2FBE",
    dateColor: "#B388FF",
    image: refEvent.image || undefined,
    aboutImage: refEvent.aboutImage || undefined,
    chips: refEvent.chips || [],
    themes: refEvent.themes || [],
    description: refEvent.description || [],
    eventYear: {
      _type: "reference",
      _ref: "03b50f6a-47cb-4859-b83e-ee3aa97caa23" // 2026 Conferences
    }
  };

  // 1. Write NDJSON file for manual import or CLI import
  const ndjsonPath = path.join(__dirname, 'nov18_virtual_event.ndjson');
  fs.writeFileSync(ndjsonPath, JSON.stringify(newEventDoc) + '\n', 'utf8');
  console.log(`Generated NDJSON file: ${ndjsonPath}`);

  // 2. If token is provided, mutate directly via API
  if (token) {
    console.log("Token detected! Creating document in Sanity...");
    const writeClient = createClient({
      projectId,
      dataset,
      apiVersion,
      token,
      useCdn: false
    });

    const res = await writeClient.createOrReplace(newEventDoc);
    console.log("Successfully created/updated event in Sanity:", res._id);

    // Also link to 2026 eventYear series if not already there
    try {
      await writeClient
        .patch("03b50f6a-47cb-4859-b83e-ee3aa97caa23")
        .setIfMissing({ events: [] })
        .append("events", [{ _type: "reference", _ref: newEventId, _key: "nov18virtual2026" }])
        .commit();
      console.log("Successfully added reference to 2026 Conference Year.");
    } catch (patchErr) {
      console.warn("Notice: could not patch eventYear (may already be referenced):", patchErr.message);
    }
  } else {
    console.log("\n--- No write token provided ---");
    console.log("To push directly to Sanity, run:");
    console.log("  node create-nov18-virtual-event.js <YOUR_SANITY_WRITE_TOKEN>");
    console.log("Or via Sanity CLI in the studio folder:");
    console.log("  npx sanity dataset import nov18_virtual_event.ndjson production");
  }
}

main().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});

