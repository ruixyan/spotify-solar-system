// Where the song comes from: a Spotify link (live API) or the local sample library.
// Below that, sliders to adjust the current song's values by hand.
import { useState } from "react";
import SongForm from "./SongForm";
import TestControls from "./TestControls";
import TrackInfo from "./TrackInfo";

export default function SignalSource({ song, track, samples, status, onSearch, onSample, onSongChange }) {
  const [source, setSource] = useState("samples"); // "samples" or "spotify"

  return (
    <section className="hud-panel">
      <h2 className="hud-heading"><span className="glyph">◇</span>Signal source</h2>

      {/* Two radio buttons styled as tabs */}
      <div className="source-tabs" role="radiogroup" aria-label="Song source">
        <label className={source === "samples" ? "active" : ""}>
          <input type="radio" name="source" value="samples" checked={source === "samples"} onChange={() => setSource("samples")} />
          Sample library
        </label>
        <label className={source === "spotify" ? "active" : ""}>
          <input type="radio" name="source" value="spotify" checked={source === "spotify"} onChange={() => setSource("spotify")} />
          Spotify link
        </label>
      </div>

      {source === "spotify" ? (
        <SongForm onSearch={onSearch} />
      ) : (
        <ul className="sample-list">
          {samples.map(sample => (
            <li key={sample.id}>
              <button className="sample-button" onClick={() => onSample(sample)}>
                <span>{sample.title}</span>
                <span className="sample-note">{sample.note}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {status && <p className="status">{status}</p>}
      <TrackInfo track={track} />

      {/* Sliders to change the current values by hand */}
      {song && (
        <details className="tuner">
          <summary>Adjust values</summary>
          <TestControls song={song} onChange={onSongChange} />
        </details>
      )}
    </section>
  );
}
