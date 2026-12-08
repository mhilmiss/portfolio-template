# Portfolio template

A Next.js portfolio template: a home slider of projects, a page for each project, an about page, and a contact panel.

## Quick start

```bash
npm install
npm run dev
npm run build
```

`npm run dev` prints a local address. Open that in a browser. `npm run build` makes the production build.

## Make it yours

| File | What to change |
| --- | --- |
| `src/content/site.ts` | Name (`wordmark`), `tagline`, page `title`, and `description`. Contact: WhatsApp (`whatsappNumber`, `whatsappMessage`, and the number in `value`), email, Instagram, and LinkedIn (`value` and `href` on each link). City clock: `panelTimeLabel` and `timeZone`. |
| `src/content/about.ts` | About copy (`headline`, `paragraphs`), `timeline`, `principles`, `facts`, and the portrait (`portrait.src`, `portrait.alt`). |
| `src/content/projects.ts` | Each project: `title`, `slug`, photos (`cover`, `images`, with alt text), the text (`summary`, `intro`, `chapters`, `quote`), and an optional `liveUrl`. |
| `public/images/` | Your photos go here. Point `portrait.src` at the about photo. Project photos can live here too. |
| `.env.example` | Copy to `.env.local`. On Vercel, leave `NEXT_PUBLIC_SITE_URL` empty. Set it only for a custom domain, including `https://`. |

Photo sizes already in the project:

- Portrait (`public/images/about-desk.jpg`): 2000×3000. The page crops it to 3:2 on desktop and 4:5 on a phone.
- Project photos: the demo files are 1200×1200. Case pages ask for 2000×1250. A local photo at 2000×1250 covers the hero (16:10) and the case cover.

## Deploy

Vercel will host it at no charge.

1. Push the project to GitHub.
2. In Vercel, import that repository and deploy.
3. Vercel fills in its own address for shared links. Set `NEXT_PUBLIC_SITE_URL` only if you use a custom domain, then redeploy.

## Credits

Instrument Serif and Instrument Sans are under the SIL Open Font License. The license texts are `src/fonts/OFL-InstrumentSerif.txt` and `src/fonts/OFL-InstrumentSans.txt`.

The project photos are from Unsplash. Replace them, and the portrait and home band, with your own photos before the site goes live.
