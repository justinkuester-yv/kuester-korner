// Verse of the Day via YouVersion Platform REST API (BSB = Bible 3034).
const APP_KEY = "aCR6cdUNdNQSmBnsAgBMCDBRYzaUWnC3GkOxbh2RmRq6u8ry";
const BASE = "https://api.youversion.com/v1";
const BIBLE_ID = 3034;
const headers = { "X-YVP-App-Key": APP_KEY };

const $ = (id) => document.getElementById(id);

// Day of year, 1–366 (Jan 1 = 1), in the visitor's local time.
function dayOfYear(d = new Date()) {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - start) / 864e5);
}

async function get(path) {
  const res = await fetch(BASE + path, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

async function load() {
  const today = new Date();
  $("date").textContent = today.toLocaleDateString(undefined, {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
  try {
    const votd = await get(`/verse-of-the-days/${dayOfYear(today)}`);
    const [passage, version] = await Promise.all([
      get(`/bibles/${BIBLE_ID}/passages/${encodeURIComponent(votd.passage_id)}`),
      get(`/bibles/${BIBLE_ID}`),
    ]);
    $("verse").textContent = passage.content.trim();
    $("ref").textContent = `${passage.reference} · ${version.abbreviation}`;
    const note = (version.copyright || version.promotional_content || "").trim();
    $("attribution").textContent =
      `${version.title} (${version.abbreviation})${note ? " · " + note : ""}`;
  } catch (err) {
    console.error(err);
    $("verse").textContent = "The TARDIS has lost the signal.";
    $("status").hidden = false;
    $("status").textContent = "Couldn't load today's verse. Please refresh in a moment.";
  }
}

load();
