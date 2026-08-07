Huck Hemway Song Requests v5

Fix: corrected Netlify function configuration.

netlify.toml now uses:
[build]
  publish = "public"

[functions]
  directory = "netlify/functions"

Deploy from GitHub. Netlify should detect netlify/functions/songs.mjs
and expose it at /.netlify/functions/songs.
