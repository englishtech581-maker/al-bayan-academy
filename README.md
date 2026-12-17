# Al-Bayan Global Academy

Multi-page, search-optimised academy website in English, العربية and اردو, with a real back end for accounts, enrollments and admin.

## Structure
- `src/assets/data/courses.js` — 30 courses in 6 tracks (edit fees, titles and outlines here)
- `src/assets/data/teachers.js` — teacher profiles (replace the "coming soon" placeholders with real teachers)
- `src/assets/data/resources.js` — free articles (add new ones at the top)
- `src/assets/data/landings.js` — SEO landing pages (one per search phrase)
- `src/assets/i18n.js` — interface text in 3 languages
- `build.mjs` — generates every page into `public/`, with titles, descriptions, canonical URLs, hreflang, schema.org data, `sitemap.xml` and `robots.txt`
- `src/assets/app.js` — student portal at `/portal/` (sign up, log in, enroll, dashboard, admin)
- `netlify/functions/api.mjs` — back end (accounts, enrollments, messages, course edits) on Netlify Blobs

## URLs
- `/`, `/ar/`, `/ur/` — home in each language
- `/courses/`, `/courses/<track>/`, `/courses/<course>/` (and the same under `/ar/` and `/ur/`)
- `/teachers/`, `/teachers/<id>/`, `/about/`, `/contact/`
- `/resources/` and `/resources/<article>/` (English)
- Landing pages: `/online-o-level-tutor/`, `/a-level-tutor-online/`, `/igcse-tutor-dubai/`, `/online-quran-classes-uk/`, `/ielts-preparation-online/`, `/online-arabic-classes-for-kids/`

## Go live on Netlify
1. Push this folder to GitHub → Netlify **Add new project → Import from Git**. Build settings come from `netlify.toml` (`node build.mjs`, publish `public`).
2. Environment variables:
   - `SITE_URL` — your real domain, e.g. `https://www.yourdomain.com` (used in canonical links and the sitemap)
   - `AUTH_SECRET` — a long random string
   - `ADMIN_EMAIL` — the email that becomes admin when it signs up
   - `NOTIFY_EMAIL` — where alert emails go (new students, enrollments, trial requests, teacher applications)
   - `RESEND_API_KEY` — free API key from resend.com (sign up there with the same email as NOTIFY_EMAIL)
3. Connect your domain, then in **Google Search Console** add the site and submit `https://yourdomain/sitemap.xml`.
4. Create a **Google Business Profile** for the academy.

## Editing
Change a data file, then run `node build.mjs` (Netlify does this automatically on each push).

## Photos
Put real photos in `src/assets/images/` and list them in `src/assets/data/photos.js` (slides and per-course). Anything not listed uses the generated artwork.
