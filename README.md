# Last War VS Duel Infographic Studio

An editable 6-day **Last War: Survival** VS Alliance Duel strategy infographic studio with live Netlify Blobs persistence, Discord markdown export, JSON backup/restore, and high-resolution PNG export.

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/JayRay801/last-war-vs-duel-studio)

## Features

- **6 Day Themes & Starter Templates:** Day 1 Radar Training (`1 DUEL PT`, Cyan), Day 2 Base Expansion (`2 DUEL PTS`, Amber), Day 3 Age of Science (`2 DUEL PTS`, Violet), Day 4 Train Heroes (`2 DUEL PTS`, Gold), Day 5 Total Mobilization (`2 DUEL PTS`, Orange), and Day 6 Enemy Buster (`4 DUEL PTS`, Crimson).
- **Pre-Loaded Day 1 Strategy:** Exact `[ALLY]` `7.2M PTS` / `23:58 ST` dump strategy out of the box.
- **Persistent Live Saving:** Backed by Netlify Functions (`netlify/functions/playbook.mjs`) and Netlify Blobs (`last-war-vs-playbook` store, key `active-playbook`).
- **Multi-Aspect Export:** Switch between **4:5 Discord (`1080×1350`)**, **1:1 Square (`1080×1080`)**, and **16:9 Wide (`1600×900`)** and download crisp PNGs (`LastWar_VS_DayX_<title>.png`) rendered via offscreen HTML5 `<canvas>`.
- **Officer Lock (`EDITOR_PIN`):** Optional write protection via `x-editor-pin` header and in-page PIN modal.

## Project Structure

```text
.
├── netlify.toml                  # Publish dir ("public"), functions dir, /api/* redirect
├── package.json                  # @netlify/blobs dependency
├── netlify/functions/
│   └── playbook.mjs              # GET & POST /api/playbook persisted in Netlify Blobs
└── public/
    └── index.html                # Single-file studio (Tailwind CSS, Lucide icons, Canvas exporter)
```

## Optional: Lock Saving to R4/R5 Officers (`EDITOR_PIN`)

1. Open your site in **Netlify** → **Site configuration → Environment variables**.
2. Click **Add a variable → Add a single variable**.
3. Set **Key** to `EDITOR_PIN` and **Value** to your R4/R5 PIN, scoped to **Functions** (mark as secret).
4. Trigger a **redeploy** (**Deploys → Trigger deploy**) so the serverless function picks up the variable.
