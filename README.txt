Huck Hemway Song Requests v4

IMPORTANT: Upload the PROJECT ROOT FOLDER to Netlify, not only the public folder.

Folder structure:
- netlify.toml
- public/index.html
- netlify/functions/songs.mjs

The Netlify Function fetches the published Google Sheet server-side and returns JSON to the page.
This avoids browser cross-origin restrictions.

Google Sheet requirements:
A1 = Artist
B1 = Song
Add/delete rows to update the public repertoire.
