const SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSX81wN996JIsLlEexMUNY-UeFQVc_p0ivVbGnNtA5MFKnA1yvJ7YtYfU-WqDDRF2sn9GqtoVb6gs10/pub?gid=0&single=true&output=csv';

function parseCSV(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else {
        field += c;
      }
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
      else if (c !== "\r") field += c;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function cleanHeader(s) {
  return (s || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

export default async () => {
  try {
    const response = await fetch(SHEET_URL, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Accept": "text/csv,text/plain,*/*"
      },
      redirect: "follow"
    });

    if (!response.ok) throw new Error(`Google Sheet returned ${response.status}`);
    const text = await response.text();
    const rows = parseCSV(text).filter(r => r.some(v => (v || "").trim()));

    if (rows.length < 2) throw new Error("No song rows found");

    const headers = rows[0].map(cleanHeader);
    const artistCol = headers.indexOf("artist");
    const songCol = headers.indexOf("song");

    if (artistCol === -1 || songCol === -1) {
      throw new Error("Sheet requires Artist and Song headers");
    }

    const songs = rows.slice(1)
      .map(r => ({
        artist: (r[artistCol] || "").trim(),
        song: (r[songCol] || "").trim()
      }))
      .filter(x => x.artist && x.song)
      .sort((a,b) => a.artist.localeCompare(b.artist) || a.song.localeCompare(b.song));

    return new Response(JSON.stringify({ songs }), {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=60"
      }
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  }
};
