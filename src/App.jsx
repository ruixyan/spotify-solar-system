// Main script. The modules in /modules each do one job and don't know about
// each other; App is the only place that connects them. It holds the state
// (the song, its title, which planet the camera follows, what the mouse is over)
// and passes it to the 3D scene and the HUD panels.
import { useEffect, useMemo, useState } from "react";
import { extractTrackId } from "./modules/trackId";
import { fetchAudioFeatures } from "./modules/spotifyFeatures";
import { fetchTrackInfo } from "./modules/oembed";
import { parseFeatures } from "./modules/parseFeatures";
import { createCache } from "./modules/cache";
import { fetchSampleLibrary } from "./modules/sampleLibrary";
import { PLANET_FEATURES } from "./modules/features";
import SolarSystem from "./scene/SolarSystem";
import HudHeader from "./components/HudHeader";
import NavArchive from "./components/NavArchive";
import SignalSource from "./components/SignalSource";
import FocusPanel from "./components/FocusPanel";

// Our server function that adds the secret API key (see api/features.js)
const FEATURES_ENDPOINT = "/api/features";
// samples.json is in /public; BASE_URL makes the path work in dev and in /dist
const SAMPLES_URL = `${import.meta.env.BASE_URL}samples.json`;

export default function App() {
  const [song, setSong] = useState(null);       // audio features
  const [track, setTrack] = useState(null);     // { title, cover }
  const [samples, setSamples] = useState([]);   // the local sample library
  const [status, setStatus] = useState("");     // "Loading…" or an error message
  const [focused, setFocused] = useState(null); // planet the camera follows, e.g. "energy"
  const [hovered, setHovered] = useState(null); // what the mouse is over: "sun", a planet, or null

  // Saved API results, kept in the browser's localStorage. Made once.
  const cache = useMemo(() => createCache(window.localStorage), []);

  // On first load: get the sample library and show the first sample
  useEffect(() => {
    fetchSampleLibrary(SAMPLES_URL)
      .then(list => {
        setSamples(list);
        if (list.length > 0) loadSample(list[0]);
      })
      .catch(error => setStatus(error.message));
  }, []);

  function loadSample(sample) {
    setSong(sample.features);
    setTrack({ title: `Sample: ${sample.title}`, cover: null });
    setFocused(null);
    setStatus("");
  }

  // Spotify link → track ID → title + features (two requests at once) → state
  async function handleSearch(input) {
    const trackId = extractTrackId(input);
    if (!trackId) return; // the form already showed why

    setStatus("Loading…");
    try {
      // Use the saved result if we've looked this song up before
      const saved = cache.get(trackId);
      const [info, features] = await Promise.all([
        fetchTrackInfo(trackId),
        saved ?? fetchAudioFeatures(trackId, FEATURES_ENDPOINT).then(parseFeatures)
      ]);
      if (!saved) cache.set(trackId, features);

      setTrack(info);
      setSong(features);
      setFocused(null); // back to the full view for the new song
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    }
  }

  // Keyboard: 1–7 travel to a planet, 0 or Esc return to the full view
  useEffect(() => {
    function handleKey(event) {
      // Don't steal keys while the user is typing in the form
      if (["INPUT", "SELECT", "TEXTAREA"].includes(event.target.tagName)) return;
      const number = Number(event.key);
      if (event.key === "Escape" || event.key === "0") setFocused(null);
      else if (number >= 1 && number <= PLANET_FEATURES.length) setFocused(PLANET_FEATURES[number - 1].field);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey); // clean up when the page closes
  }, []);

  return (
    <>
      {/* The full-screen 3D scene, behind everything */}
      <SolarSystem song={song} focused={focused} onFocus={setFocused} hovered={hovered} onHover={setHovered} />

      {/* Left column: readout and the list of bodies */}
      <div className="hud-column hud-left">
        <HudHeader song={song} track={track} />
        <NavArchive song={song} focused={focused} hovered={hovered} onSelect={setFocused} onHover={setHovered} />
      </div>

      {/* Right column: where the song comes from, and details on the selected body */}
      <div className="hud-column hud-right">
        <SignalSource
          song={song}
          track={track}
          samples={samples}
          status={status}
          onSearch={handleSearch}
          onSample={loadSample}
          onSongChange={setSong}
        />
        <FocusPanel song={song} focused={focused} hovered={hovered} onSelect={setFocused} />
      </div>

      <p className="controls-hint">
        Drag <b>look</b> · Scroll <b>zoom</b> · Click <b>travel</b> · 1–7 <b>jump</b> · Esc <b>return</b>
      </p>
    </>
  );
}
