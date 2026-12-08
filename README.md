# Song Solar System

Paste a Spotify track link, and the song's audio features become a 3D solar system.
Built with React, React Three Fiber and drei.

## Run it

1. Install Node.js (version 20 or newer).
2. In this folder, install the packages:
   ```
   npm install
   ```
3. Copy `.env.example` to a new file named `.env`, and paste your RapidAPI key after `RAPIDAPI_KEY=`.
   (Not needed for the sample library, only for Spotify links.)
4. Start the dev server:
   ```
   npm run dev
   ```
5. Open the link it prints (usually http://localhost:5173).

After changing `.env`, stop the server (Ctrl+C) and run `npm run dev` again.

## Deploy to Vercel

1. Put the project on GitHub (GitHub Desktop: File → Add Local Repository, then Publish).
   `.gitignore` keeps `.env` and `node_modules` out of the repository.
2. On vercel.com: Add New → Project → import the GitHub repository.
   Vercel detects Vite on its own: build command `npm run build`, output folder `dist`.
3. Before deploying, open Environment Variables and add `RAPIDAPI_KEY` with your key.
4. Deploy. Every push to GitHub redeploys the site.

The `api/` folder becomes a serverless function at `/api/features`. It adds the key on the
server, so the key never appears in the site's JavaScript, and Vercel's CDN keeps each song's
answer for a week so repeat lookups don't use your daily RapidAPI requests.

## What's where

```
api/
  features.js           Vercel serverless function: adds the secret key, asks RapidAPI
public/
  samples.json          Local sample library (made-up values), loaded with fetch
src/
  main.jsx              Starts React and loads the styles
  App.jsx               Main script: connects the modules, holds the state, keyboard shortcuts
  styles.css            All the styles (observatory HUD look)
  modules/              Self-contained ES6 modules, no React, no globals
    trackId.js            Reads a track ID out of a link (pure)
    spotifyFeatures.js    Audio features request through /api/features (endpoint passed in)
    oembed.js             Spotify oEmbed request: title and cover
    parseFeatures.js      Cleans the raw API response (pure)
    cache.js              Saved results in any storage you pass in (e.g. localStorage)
    sampleLibrary.js      Loads samples.json
    features.js           Feature list, descriptions, orbit math, formatValue (pure)
  components/           The HUD panels (React)
    HudHeader.jsx         Title, live UTC clock, counters
    NavArchive.jsx        Clickable list of the sun and planets
    SignalSource.jsx      Sample library / Spotify link tabs, plus value sliders
    FocusPanel.jsx        Details on the selected or hovered body
    SongForm.jsx          Link form with validation (Constraint Validation API)
    TestControls.jsx      Sliders that adjust the current song
    TrackInfo.jsx         Cover art and title
  scene/                The 3D scene (Three.js through React Three Fiber)
    SolarSystem.jsx       The <Canvas>: lights, stars, grid, controls, finishing effects
    Nebula.jsx            The cloudy sky, colored by the key
    Sun.jsx               Color = key, glow = energy, pulse = tempo
    Planet.jsx            Size = value, ring over 60%, tilt = minor key, surface + atmosphere
    AsteroidBelt.jsx      Rock count = loudness
    CameraRig.jsx         Fly to a selected planet and follow it
    shaders.js            Shader code (GLSL) for planet surfaces, atmospheres and the nebula
```

## Controls

- Drag to look around, scroll to zoom
- Click a planet (or its row in the archive) to fly to it; click the sun to return
- Keys 1–7 jump to a planet; 0 or Esc returns to the full view
- Hover a planet to pause the orbits and read it

## Song sources

- **Sample library** (default): five made-up songs from `public/samples.json`. Uses no API requests.
- **Spotify link**: paste a track link to load its real audio features from RapidAPI.
- **Adjust values**: sliders that change the current song by hand.

## Build for production

```
npm run build
```
Vite writes minified, production-ready files to `dist/`. `npm run preview` serves that folder to check it.

## What the visuals mean

- **Sun:** color is the key, glow is the energy, and it pulses once per beat.
- **Planets:** one per feature, sized by its value. Features over 60% get a ring.
- **Orbits:** faster songs orbit faster; minor keys tilt the orbits.
- **Asteroid belt:** louder songs have more rocks.
- **Surfaces:** acoustic songs make rocky, cratered planets; electronic songs make gas giants.
  Energy makes the clouds swirl faster.
- **Atmospheres:** brighter for happier songs (valence).
- **Sky:** a nebula colored by the key.
- **Stars:** twinkle faster for more danceable songs.
- New songs ease into place instead of jumping.

## Credits

- Value noise in `scene/shaders.js` adapted from Inigo Quilez, "Noise - value - 3D" (https://www.shadertoy.com/view/4sfGzS), MIT License.

## Saving API requests

Each song's audio features are saved in the browser (`localStorage`) after the first lookup,
so looking up the same song again doesn't use one of your daily RapidAPI requests.
To clear them, open DevTools → Application → Local Storage and delete the `song-solar-system:...` entries.
