# Submission Checklist — Blackcoffer Visualization Dashboard

The assignment asks you to fill out a Google Form, upload an **article** to Google Drive, and paste the Drive URL into the form. Code submission is implicit (link from the article). Here is everything you need to do before submitting.

## Submission link
https://forms.gle/YBV6Xka5WsrPwYsB8

---

## Pre-submission checklist

### 1. Capture screenshots
Before zipping anything, run the project and take 4–6 PNG screenshots — the article reads much better with images. Suggested shots:

1. **Hero** — the full dashboard with no filters applied (KPIs + several charts visible).
2. **Filtered view** — pick `pestle = Economic` and `country = United States of America`, screenshot it. Shows filters working.
3. **Line chart close-up** — Intensity / Likelihood / Relevance over End Year with a tooltip visible (hover over a point first).
4. **Topic bubble chart** — shows the custom D3 visualization.
5. **Sidebar** — close-up of the filter sidebar so reviewers can see all 9 filters listed.
6. (Optional) **Mobile view** — resize the browser to <720px and screenshot.

How to take: Windows `Win + Shift + S`. Save to `n:\BlackCoffer\screenshots\` (already implied in the README).

### 2. Push code to GitHub (required to share)
A reviewer needs to see your code. Create a public GitHub repo and push:

```powershell
cd n:\BlackCoffer
git add .
git commit -m "Blackcoffer dashboard: MERN + D3 visualization"
git branch -M main
git remote add origin https://github.com/<your-username>/blackcoffer-dashboard.git
git push -u origin main
```

`jsondata.json` is intentionally **not** in `.gitignore` — keep it in the repo so the seed script works for the reviewer. `.env` is ignored; that's correct (it contains nothing secret here, but it's good practice).

### 3. Convert the article to a Google Doc (or PDF)
The form expects a Google Drive link. Two easy paths:

**Path A — Google Doc (recommended, looks best):**
1. Open Google Drive → New → Google Doc
2. Title it: "Blackcoffer Visualization Dashboard — Nikhil"
3. Open `ARTICLE.md` in any text editor, copy the contents, paste into the Doc
4. Inline the screenshots (Insert → Image → Upload)
5. Before submitting, **replace the placeholder line at the bottom of the article** with your real GitHub URL
6. File → Share → "Anyone with the link can view"
7. Copy the share URL — that's what goes in the Google Form

**Path B — PDF (faster):**
1. Convert `ARTICLE.md` to PDF (VS Code's "Markdown PDF" extension, or `pandoc ARTICLE.md -o article.pdf`)
2. Upload PDF to Google Drive
3. Right-click → Share → "Anyone with the link" → copy the URL

### 4. (Optional but recommended) Record a 60-second demo video
- Use Windows Game Bar (`Win + G`) or Loom (loom.com — free).
- Show: dashboard load → change a filter → another filter → charts updating.
- Upload to YouTube as **Unlisted** or to Drive.
- Add the link to your article ("Live demo: …" line at the bottom).

### 5. (Optional) Deploy live
If you want a clickable demo URL in your article:
- **Frontend:** push `client/` to Vercel — `vercel deploy` after `npm i -g vercel`.
- **Backend:** Render.com or Railway.app — free tier works. Update the Vite proxy to point at the deployed API.
- **Database:** MongoDB Atlas free tier (`mongodb+srv://...`).
- Reviewers always love a live link.

---

## Files in your final submission

| File | Goes where |
|---|---|
| `ARTICLE.md` (converted → Google Doc or PDF) | Google Drive — share URL in the form |
| Everything else (`server/`, `client/`, `jsondata.json`, `README.md`, `.gitignore`) | GitHub repo — link from the article |
| `screenshots/*.png` | Embed in the Google Doc; commit to GitHub too |

## Files NOT to include
- `node_modules/` (in both server and client — already gitignored)
- `server/.env` (gitignored; the `.env.example` is enough for reviewers)
- Any local data dumps from MongoDB

---

## Filling the Google Form
1. Open https://forms.gle/YBV6Xka5WsrPwYsB8
2. Fill the personal info section.
3. In the field that asks for the Drive URL, paste the Google Doc (or PDF) share link.
4. Submit.

---

## Project summary (paste into the form if it asks for a description)
> Full-stack MERN data visualization dashboard for Blackcoffer's strategic-insights JSON dataset. Express + MongoDB API serves nine aggregated buckets and a unified filter pipeline; React + D3.js frontend renders 8 interactive cards (multi-series line, horizontal bars, donut, bubble pack) driven by 9 sidebar filters (End Year, Topic, Sector, Region, PEST, Source, SWOT, Country, City) plus a Reset action. Includes a JSON sanitizer that handles unescaped control characters in the source file. ~1,000 records seeded, ~400 LOC of D3, dark-themed responsive UI.
