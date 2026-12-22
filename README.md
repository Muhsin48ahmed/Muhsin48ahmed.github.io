# 3D Portfolio — Muhsin Ahmed

An interactive portfolio in ivory, emerald and gold. All WebGL assets run locally.

| Section | Interaction |
| --- | --- |
| Hero | Drag the kinetic sculpture, switch between Orbit, Wave and Helix, or pause motion. |
| Projects | Open any of eight full-screen case studies. Switch between Model, Wireframe, Architecture and Process. |
| About | Select the laptop, notebook or coffee for a shortcut. Press a 3D key to highlight a skill group. |
| Journey | Select a contour map checkpoint or expand its matching career entry. |
| Recognition | Open a framed award summary for a closer look. |
| Contact | Flip the contact card or send a message. The envelope animation plays after a successful Formspree response. |

Without a Formspree ID, the local site opens an email draft. A draft cannot confirm delivery, so the card stays available.
The browser tests simulate the response without sending email.

## Portfolio guide

Use ⌘K or Ctrl K to search by project, technology or section. The guide also includes a
recruiter summary and an extractive question-answering tool. It ranks passages from
`src/content/portfolio.ts` locally, links back to the relevant section and sends no questions
to an external service.

## Project scenes and predictions

Open a case study to rotate its model or switch camera views. Scene assets load on demand.
The sources for the two imported models are listed in `public/models/credits.txt`.

The Nairobi lab combines an area estimate calculated from the capstone’s published summary
statistics in `src/world/surgeModel.ts` with a separate chart of 144 calibrated classifier
outputs. The latter uses three example pickups, 24 hours and two rain settings, all travelling
to JKIA on 19 June 2024. The city and vehicle positions are illustrative.

To regenerate the scores, use the Python environment of your own trusted capstone checkout.
The script loads its joblib classifier and preprocessing code and scores synthetic trips.
Only `src/world/rideScores.json` is needed by the site. Keep raw trip data and model files
outside the portfolio.

```bash
CAPSTONE=../DataScienceProject/nairobi-surge-analysis
"$CAPSTONE/.venv/bin/python" scripts/score-rides.py "$CAPSTONE"
```

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit + component tests
npm run coverage   # coverage report (80% threshold)
npm run build      # production build in dist/
npm run preview    # serve the production build
```

## Two views

- **3D (default):** the scroll-driven world described above.
- **Classic (`/?view=classic`):** the same content as a fast, normal page with no WebGL. Projects show their
  full write-ups, charts and the surge lab inline. The hero links to it, and its menu links back.
  Static renders are stored as WebP files in `public/`.

## Testing

```bash
npm test           # unit and component tests (Vitest)
npm run coverage   # with coverage (80% threshold)
npm run e2e        # end-to-end tests (Playwright) on desktop and mobile, both views
```

The end-to-end suite builds and serves the site, then covers loading, navigation, opening a project, the
surge lab, the contact form, the résumé download and horizontal overflow. It also runs an axe accessibility
audit (WCAG 2.1 AA) on both views. Locally it uses your installed Chrome; CI installs Chromium and must pass
before every deploy.

## Configuration

Copy `.env.example` to `.env` and fill in:

- `VITE_SITE_URL` — the deployed origin, used for link-preview (Open Graph) tags. The preview card is
  `public/og.jpg`, regenerated from `scripts/og-card.svg` with `./scripts/build-og.sh`.
- `VITE_FORMSPREE_ID` — a [Formspree](https://formspree.io) form ID for the contact form. Leave it empty and the
  form opens the visitor's email app with the message filled in.

## How it works

- Update the profile, projects, awards and experience in `src/content/portfolio.ts`. The four map checkpoints are positioned in `src/components/Journey.tsx`.
- Set typography and colours in `src/index.css` and `src/components/hero.css`.
- `KineticArt` loads `src/world/kinetic.ts` near the viewport. Offscreen canvases stop rendering, and static images cover unsupported WebGL and Classic view.
- The gallery shares an on-demand WebGL renderer in `src/world/exhibits.ts` across six illustrative scenes. Aero Runner and Ember & Oak use CSS perspective and the actual project screenshots. The models illustrate each project and do not represent measured data.
- Lenis smooths scrolling, while intersection observers reveal content as it enters the viewport. Reduced motion disables scroll inertia, automatic movement and transition effects.

## Credits

- Archived astronaut model by [Quaternius](https://poly.pizza/m/3hC2i0CTuO), CC0 (public domain).
- Fonts: Inter, Space Grotesk, JetBrains Mono (self-hosted via Fontsource, SIL OFL).

## Deploy

Every push to `main` runs the tests and deploys to GitHub Pages through `.github/workflows/deploy.yml`
(live at https://muhsin48ahmed.github.io). The workflow sets `VITE_SITE_URL`; add a repository secret named
`FORMSPREE_ID` to enable the contact form there.

`npm run build` also produces a static `dist/` folder that Vercel, Netlify or Cloudflare Pages can host.
