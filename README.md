# Study Space

A client-side React study workspace for seven modules and ten chapters per module. Progress, renamed modules and chapters, and per-resource completion are saved in the browser's `localStorage`.

## Run locally

```sh
npm install
npm run dev
```

Build the static site with `npm run build`. The output in `dist/` can be hosted on GitHub Pages.

## Publish on GitHub Pages

The workflow at `.github/workflows/deploy-pages.yml` builds the app and deploys `dist/` whenever `main` or `master` is pushed. Create a GitHub repository, push this project to one of those branches, then open the repository's **Settings → Pages** and set **Source** to **GitHub Actions**. GitHub will show the published address under Pages after the first successful workflow run.

For Discord in production, add a repository Actions variable named `VITE_DISCORD_PROXY_URL` with the deployed Cloudflare Worker URL. The build workflow passes that URL to Vite. This site's GitHub Pages origin is `https://massinr.github.io`; it is included in `ALLOWED_ORIGINS` in `wrangler.toml`. Redeploy the Worker after changing its configuration. Keep `DISCORD_WEBHOOK_URL` only in `.env.local` for local testing or as a Cloudflare Worker secret for production.

## Add chapter materials

Edit the relevant chapter in `src/data.js`. Add videos with `videos: [{ id: 'lecture-1', title: 'Lecture title', url: 'https://youtu.be/VIDEO_ID' }]`. Add PDFs with `pdfs: [{ id: 'reading-1', title: 'Reading title', url: './materials/reading.pdf' }]`. A chapter can have any number of videos and PDFs. YouTube and Vimeo links are converted to their embed players.

Put local PDF files in `public/materials/`. Vite copies those files into the static site so the browser can display them inline; the student does not need to download them separately. Keep video links to providers that allow embedding.

## Daily Discord study plan

The dashboard's “See today's plan” button shows today's and tomorrow's courses; “Send progress report” sends completed chapters, remaining chapter ranges, and resource completion counts to the same Discord webhook. For local testing, copy `.env.example` to `.env.local` and set `DISCORD_WEBHOOK_URL`; the Vite development server reads it server-side and the value is not bundled into browser JavaScript.

For the public GitHub Pages site, deploy `worker/discord-webhook.js` as a Cloudflare Worker. Set a fresh webhook URL as the Worker secret `DISCORD_WEBHOOK_URL`, deploy the `ALLOWED_ORIGINS` value in `wrangler.toml`, then add `VITE_DISCORD_PROXY_URL` in the repository's **Settings → Secrets and variables → Actions → Variables** using the Worker URL. Push a new commit or rerun the Pages workflow after adding/changing the variable so Vite embeds the correct relay endpoint.

Never put the Discord webhook URL in a `VITE_` variable or frontend source: Vite embeds those values into public JavaScript. The link shared in the chat contains its webhook token; regenerate it in Discord before adding the replacement as a Worker secret.

## Progress storage

Saved data stays in the same browser profile on the device that uses the site. It survives page refreshes and normal browser restarts, but it does not sync to another device or browser and can be cleared when site data is removed. The site does not send progress to a server.
