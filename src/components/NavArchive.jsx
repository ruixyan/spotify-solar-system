// The list of bodies (the sun and every planet) with their values.
// Clicking a row flies the camera there; hovering a row highlights it in the scene.
import { PLANET_FEATURES, formatValue } from "../modules/features";

export default function NavArchive({ song, focused, hovered, onSelect, onHover }) {
  return (
    <section className="hud-panel">
      <h2 className="hud-heading"><span className="glyph">▸</span>Navigation archive</h2>

      <ul className="archive">
        {/* 00: the sun. Selecting it returns to the full view. */}
        <li>
          <button
            className={`archive-row ${focused === null ? "active" : ""} ${hovered === "sun" ? "hover" : ""}`}
            onClick={() => onSelect(null)}
            onMouseEnter={() => onHover("sun")}
            onMouseLeave={() => onHover(null)}
          >
            <span className="archive-number">00</span>
            <span className="archive-name"><span className="dot sun-dot" />Sun</span>
            <span className="archive-value">{song ? formatValue("key", song.key) : "—"}</span>
          </button>
        </li>

        {PLANET_FEATURES.map((feature, i) => {
          const value = song?.[feature.field];
          return (
            <li key={feature.field}>
              <button
                className={`archive-row ${focused === feature.field ? "active" : ""} ${hovered === feature.field ? "hover" : ""}`}
                onClick={() => onSelect(feature.field)}
                onMouseEnter={() => onHover(feature.field)}
                onMouseLeave={() => onHover(null)}
              >
                <span className="archive-number">{String(i + 1).padStart(2, "0")}</span>
                <span className="archive-name">
                  <span className="dot" style={{ background: feature.color }} />
                  {feature.label}
                </span>
                <span className="archive-value">{song ? formatValue(feature.field, value) : "—"}</span>
                {/* A thin bar showing the value, 0–100% */}
                <span className="archive-bar">
                  <span style={{ width: `${(value ?? 0) * 100}%`, background: feature.color }} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <details className="field-notes">
        <summary>Field notes</summary>
        <p>Each planet is one feature of the song, sized by its value. Features over 60% get a ring.</p>
        <p>Faster songs orbit faster. Minor keys tilt the orbits. Louder songs have more asteroids.</p>
        <p>Acoustic songs make rocky planets; electronic songs make gas giants. Energy stirs the clouds, and happier songs give brighter atmospheres.</p>
        <p>The sky takes its colors from the song's key.</p>
      </details>
    </section>
  );
}
