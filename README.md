# Developa Technologies

Edit copy in public/index.html, colours and layout in public/styles.css and gallery order in public/main.js. Replace public/brand/Developa-Rounded.png to update every logo. Change individual roles or the 3d and ® suffixes in public/brand.css. The browser icon is public/favicon.svg. Screenshots in public/images are original captures. Keep the DM Sans licence with the local fonts.

Run npm run build and preview with npm run dev. Cloudflare Worker developa-tech publishes public/ from main using npx wrangler deploy. Preview branches use npx wrangler versions upload.

Launch list: Cloudflare D1 database developa-launch, table signups (email and joined_at in UTC), created on first signup. Read in the private Cloudflare D1 console with SELECT email, joined_at FROM signups ORDER BY joined_at DESC. Only use for the Developa 3D launch announcement. The form records interest and does not send mail. Run with npm run dev to test locally.
