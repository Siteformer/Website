# Developa website

The public marketing website for Developa Technologies, deployed with Cloudflare Workers Static Assets.

## Edit the website

- `public/index.html` — headings, content, page sections and links.
- `public/styles.css` — layout, typography, colours and mobile styling. Design tokens are at the top.
- `public/main.js` — mobile navigation and small client-side interactions.
- `public/favicon.svg` — temporary brand mark.
- `wrangler.jsonc` — Cloudflare Worker name and static assets directory.

The site uses plain HTML, CSS and JavaScript with no frontend dependencies or proprietary page builder. The hero drawing is a conceptual site illustration, not a screenshot of Developa. All main copy is editable in the HTML.

## Development

With Node.js installed, run `npm run build` to validate the page and assets. Use `npm run dev` to preview with Wrangler.

### Cloudflare Workers Builds

Use the following settings:

- Production branch: `main`
- Root directory: repository root
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Non-production preview command: `npx wrangler versions upload`
- Worker name: `developa-tech`

The build validates the static files; Cloudflare publishes the `public/` directory directly.

Once connected, commits to the production branch trigger deployments. Check the build log and preview before connecting a custom domain.

No customer portal, account system, mailing list or backend is included yet.

## AI-assisted editing

Open this repository in Codex or another coding assistant and describe the changes you want. For example: "Update the Developa hero heading, preserve the mobile layout, and run the build." See AGENTS.md for repository-specific guidance.
