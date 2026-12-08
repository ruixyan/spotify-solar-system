// Sliders that edit the current song's values directly, so you can see
// how each value changes the scene without using any API requests.
import { KEY_NAMES, PLANET_FEATURES } from "../modules/features";

export default function TestControls({ song, onChange }) {
  // Copy the song with one value changed, and send it back up to App
  function set(field, value) {
    onChange({ ...song, [field]: value });
  }

  return (
    <div className="test-controls">

      <label>
        <span>Key</span>
        <select value={song.key} onChange={event => set("key", Number(event.target.value))}>
          {KEY_NAMES.map((name, i) => <option key={name} value={i}>{name}</option>)}
          <option value={-1}>Not detected</option>
        </select>
      </label>

      <label>
        <span>Mode</span>
        <select value={song.mode} onChange={event => set("mode", Number(event.target.value))}>
          <option value={1}>Major</option>
          <option value={0}>Minor</option>
        </select>
      </label>

      <Slider label="Tempo" value={song.tempo} min={50} max={200} step={1}
        display={`${song.tempo} BPM`} onChange={value => set("tempo", value)} />

      <Slider label="Loudness" value={song.loudness} min={-30} max={0} step={0.1}
        display={`${song.loudness.toFixed(1)} dB`} onChange={value => set("loudness", value)} />

      {/* One slider for each planet feature (all 0–1 scores) */}
      {PLANET_FEATURES.map(feature => (
        <Slider
          key={feature.field}
          label={feature.label}
          color={feature.color}
          value={song[feature.field]}
          min={0} max={1} step={0.01}
          display={`${Math.round(song[feature.field] * 100)}%`}
          onChange={value => set(feature.field, value)}
        />
      ))}
    </div>
  );
}

// One labeled range slider. Number() is needed because inputs give back text.
function Slider({ label, color, value, min, max, step, display, onChange }) {
  return (
    <label>
      <span>
        {color && <span className="dot" style={{ background: color }} />}
        {label}
      </span>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={event => onChange(Number(event.target.value))} />
      <span className="test-value">{display}</span>
    </label>
  );
}
