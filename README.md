# Tuc's Kitchen by Maya

The bilingual website for Tuc's Kitchen (Montréal caterer & private chef), built with [Astro](https://astro.build).

- English: `/`
- French (Québec): `/fr/`

## Where things live

| What | File |
|---|---|
| All text, in English and French (services, dishes, FAQ, form labels…) | `src/data/content.json` |
| Photos | `src/assets/img/` |
| Form delivery (Formspree) and Instagram links | `src/config.ts` |
| Colours, fonts, layout | `src/styles/global.css` |
| Page sections | `src/components/` (Header, Hero, Services, RecentTables, MeetMaya, HowItWorks, Gallery, Faq, Inquire) |

Photos are resized and converted to WebP automatically when the site builds, so you can drop in full-size JPGs.

**Add a gallery photo:** put the file in `src/assets/img/`, then add an entry to the `GAL` list in `content.json`, for example:
`{"src": "my-photo.jpg", "cat": "main", "en": "English caption", "fr": "Légende en français"}`
Categories: `start` (starters), `main` (mains), `dessert` (desserts), `spread` (spreads & tables).

## Run it on your computer (optional)

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm run dev
```
Then open http://localhost:4321.

## 1. Put it on GitHub

1. Create a new **private** repository on GitHub (e.g. `tucs-kitchen`). Don't add a README.
2. Upload this folder's contents (everything here except `node_modules`, `dist` and `.astro`, which the zip already leaves out). Either drag the files into GitHub's "uploading an existing file" page, or from a terminal:
   ```
   git init
   git add .
   git commit -m "Tuc's Kitchen website"
   git branch -M main
   git remote add origin https://github.com/YOUR-ACCOUNT/tucs-kitchen.git
   git push -u origin main
   ```

## 2. Connect it to Cloudflare Pages

1. In the Cloudflare dashboard, go to **Workers & Pages → Create**, choose **Pages**, then **Connect to Git** and pick the repository.
2. Build settings:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
3. Save and deploy. You'll get a free `*.pages.dev` address to check the site.

From then on, every push to `main` rebuilds and publishes the site automatically.

## 3. Connect the domain (bought on Namecheap)

Recommended: let Cloudflare handle DNS.

1. In Cloudflare, **Add a domain** (free plan) and enter the domain. Cloudflare shows you two nameservers.
2. In Namecheap, under **Domain List → Manage → Nameservers**, choose **Custom DNS** and paste Cloudflare's two nameservers. Changes can take a few hours.
3. In your Pages project, open **Custom domains**, add the domain (and `www`), and Cloudflare sets up HTTPS automatically.
4. Put the final address in `astro.config.mjs` (`site: 'https://your-domain'`) so search engines get the right English/French links.

The domain stays registered (and renewed) at Namecheap. Tip: make sure it's in an account Maya controls or can take over.

## 4. Make the form deliver to tucskitchen@gmail.com

1. Sign up at [formspree.io](https://formspree.io) with **tucskitchen@gmail.com** and confirm the email.
2. Create a new form. Copy its endpoint (looks like `https://formspree.io/f/abcdwxyz`).
3. Paste it into `FORM_ENDPOINT` in `src/config.ts`, commit and push.
4. Send a test inquiry from the live site. The first one may ask you to confirm in Formspree.

Until the endpoint is set, the form shows the thank-you message but nothing is sent. Check Formspree's free-plan limits to make sure they fit Maya's volume of inquiries.

## Instagram feed (optional, currently hidden)

`src/components/InstagramFeed.astro` holds a photo grid section that's not shown right now. To bring it back with a live feed, switch Maya's Instagram to a Business or Creator account, create a free [Behold](https://behold.so) feed, paste its widget code into that component, and add `<InstagramFeed lang={lang} />` to `src/components/Page.astro`.
