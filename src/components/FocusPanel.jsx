// Details about one body: the one the camera follows, or else the one under the mouse.
import { PLANET_FEATURES, RING_THRESHOLD, SUN_DESCRIPTION, formatValue, orbitPeriod, orbitRadius } from "../modules/features";

export default function FocusPanel({ song, focused, hovered, onSelect }) {
  // Prefer the followed planet; otherwise show whatever is hovered
  const target = focused ?? hovered;
  const tempo = song?.tempo || 60;

  let content;
  if (target === "sun") {
    content = (
      <>
        <p className="focus-kicker">00 / Star</p>
        <h3 className="focus-name">Sun</h3>
        <p className="focus-value">
          {song ? `${formatValue("key", song.key)} ${formatValue("mode", song.mode)}` : "—"}
        </p>
        <p className="focus-description">{SUN_DESCRIPTION}</p>
        <dl className="focus-data">
          <div><dt>Pulse</dt><dd>{formatValue("tempo", tempo)}</dd></div>
          <div><dt>Glow</dt><dd>{song ? formatValue("energy", song.energy) : "—"}</dd></div>
        </dl>
      </>
    );
  } else if (target) {
    const index = PLANET_FEATURES.findIndex(feature => feature.field === target);
    const feature = PLANET_FEATURES[index];
    const value = song?.[feature.field] ?? 0;
    const radius = orbitRadius(index);
    content = (
      <>
        <p className="focus-kicker">{String(index + 1).padStart(2, "0")} / Feature planet</p>
        <h3 className="focus-name" style={{ color: feature.color }}>{feature.label}</h3>
        <p className="focus-value">{song ? formatValue(feature.field, value) : "—"}</p>
        <span className="focus-bar"><span style={{ width: `${value * 100}%`, background: feature.color }} /></span>
        <p className="focus-description">{feature.description}</p>
        <dl className="focus-data">
          <div><dt>Orbit</dt><dd>{radius.toFixed(1)} u</dd></div>
          <div><dt>Period</dt><dd>{orbitPeriod(radius, tempo).toFixed(1)} s</dd></div>
          <div><dt>Ring</dt><dd>{value > RING_THRESHOLD ? "Yes" : "No"}</dd></div>
          {/* Surface type comes from acousticness, the same for every planet */}
          <div><dt>Surface</dt><dd>{song ? (song.acousticness >= 0.5 ? "Rocky" : "Gaseous") : "—"}</dd></div>
          <div><dt>Weather</dt><dd>{song ? (song.energy >= 0.6 ? "Stormy" : song.energy >= 0.3 ? "Active" : "Calm") : "—"}</dd></div>
          <div><dt>Atmosphere</dt><dd>{song ? (song.valence >= 0.5 ? "Bright" : "Dim") : "—"}</dd></div>
        </dl>
      </>
    );
  } else {
    content = (
      <>
        <p className="focus-kicker">No body selected</p>
        <p className="focus-description">Hover over a planet to read it, or click one to travel there.</p>
      </>
    );
  }

  return (
    <section className="hud-panel">
      <h2 className="hud-heading"><span className="glyph">◐</span>In focus</h2>
      {content}

      {/* Travel to a hovered planet, or return from a followed one */}
      {focused && (
        <button className="hud-button" onClick={() => onSelect(null)}>× Return to full view</button>
      )}
      {!focused && hovered && hovered !== "sun" && (
        <button className="hud-button" onClick={() => onSelect(hovered)}>▸ Travel here</button>
      )}
    </section>
  );
}
