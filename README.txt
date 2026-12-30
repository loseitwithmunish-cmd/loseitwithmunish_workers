LOSE IT WITH MUNISH - CLOUDFLARE WORKERS VERSION

Folder layout
  public/        website files (index.html, css, js, images, videos)
  src/index.js   visitor logging + collab form backend
  wrangler.jsonc Cloudflare config
  apps-script/   Google Sheet script (not deployed to Cloudflare)

Day 0 video:      upload as public/videos/day0.mp4 (MP4, under 25 MB)
Left side photo:  upload as public/images/snap3.jpg
Daily weight:     edit currentWeight in public/js/config.js
Videos:           add to youtubeVideoIds / instagramPostUrls / facebookVideoUrls in public/js/config.js

Cloudflare > your Worker > Settings > Variables and Secrets:
  SHEET_URL  (type: Secret)  Apps Script web app URL
  SHEET_KEY  (type: Secret)  same value as SECRET in Code.gs
