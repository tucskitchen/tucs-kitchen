# Tuc's Kitchen by Maya

The bilingual website for Tuc's Kitchen (Montréal caterer & private chef), built with [Astro](https://astro.build).

- English: `/`
- French (Québec): `/fr/`

## Where things live

| What | File |
|---|---|
| All text, in English and French (services, dishes, FAQ, form labels…) | `src/data/content.json` |
| Photos | `src/assets/img/` |
| Form delivery (Web3Forms) and Instagram links | `src/config.ts` |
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

## 2. Cloudflare hosting (done)

The site runs as a Cloudflare Worker named **tucs-kitchen**, connected to this GitHub repo:
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (settings in `wrangler.jsonc`)
- Current address: https://tucs-kitchen.tucskitchen.workers.dev

Every push to `main` rebuilds and publishes the site automatically.

## 3. Form delivery (Web3Forms → tucskitchen@gmail.com)

The inquiry form sends through [Web3Forms](https://web3forms.com) (free: 250 submissions a month), logged in as tucskitchen@gmail.com.
- The access key goes in `WEB3FORMS_KEY` in `src/config.ts`. It's meant to be public, so it's fine in the code.
- Emails arrive as "New inquiry – Tuc's Kitchen website" (or the French version). Hitting Reply answers the client directly.
- Check spam the first time and mark it "Not spam".

Until the key is set, the form shows the thank-you message but nothing is sent.

## 4. Launch checklist: when the real domain is ready (Namecheap)

- [ ] **Move DNS to Cloudflare:** in Cloudflare, **Add a domain** (free plan) and enter the domain. Cloudflare shows two nameservers.
- [ ] **Namecheap:** go to **Domain List → Manage → Nameservers** and choose **Custom DNS**. Paste Cloudflare's two nameservers. This can take a few hours.
- [ ] **Attach the domain to the site:** in Cloudflare, open **Workers & Pages → tucs-kitchen → Settings → Domains & Routes → Add → Custom domain**. Add the domain, then `www` too. HTTPS is set up automatically.
- [ ] **Site address in the code:** in `astro.config.mjs`, change `site:` from the workers.dev address to `https://your-domain`, then commit and push. This fixes the link-preview image and the English/French links for Google.
- [ ] **Web3Forms:** in the Web3Forms dashboard, open the "Tuc's Kitchen - Contact Form" settings and change **Website URL** to the new domain. The access key stays the same, so nothing changes in the code.
- [ ] **Test the form** from the new domain and confirm the email arrives at tucskitchen@gmail.com.
- [ ] **Link preview:** paste the new URL into the Facebook Sharing Debugger (developers.facebook.com/tools/debug) and click **Scrape Again**, so the beige logo shows when it's shared.
- [ ] **Google:** add the domain in Google Search Console and request indexing of the English and French pages. Then put the new URL on Maya's Google Business Profile and in her Instagram bio.
- [ ] **Ownership:** make sure the domain lives in an account Maya controls or can take over, with auto-renew on.

## Instagram feed (optional, currently hidden)

`src/components/InstagramFeed.astro` holds a photo grid section that's not shown right now. To bring it back with a live feed, switch Maya's Instagram to a Business or Creator account, create a free [Behold](https://behold.so) feed, paste its widget code into that component, and add `<InstagramFeed lang={lang} />` to `src/components/Page.astro`.
