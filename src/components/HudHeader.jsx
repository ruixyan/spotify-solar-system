// Top-left readout: title, a live UTC clock with the signal status,
// and counters for the song's whole-song values.
import { useEffect, useState } from "react";
import { PLANET_FEATURES, RING_THRESHOLD, asteroidCount, formatValue } from "../modules/features";

export default function HudHeader({ song, track }) {
  // Re-render once a second so the clock ticks.
  // The cleanup function stops the timer if the component is removed.
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  const utc = now.toISOString().slice(11, 19); // "05:57:12"

  const signal = track ? track.title : "Awaiting signal";

  // Each counter: a label, the value, and an optional unit
  const counters = [
    { label: "Tempo", value: song ? Math.round(song.tempo) : "—", unit: "BPM" },
    { label: "Key", value: song ? formatValue("key", song.key) : "—" },
    { label: "Mode", value: song ? (song.mode === 1 ? "Maj" : "Min") : "—" },
    { label: "Meter", value: song ? `${song.time_signature}/4` : "—" },
    { label: "Level", value: song ? song.loudness.toFixed(1) : "—", unit: "dB" },
    { label: "Asteroids", value: song ? asteroidCount(song.loudness) : "—" },
    { label: "Ringed", value: song ? PLANET_FEATURES.filter(f => song[f.field] > RING_THRESHOLD).length : "—" },
    { label: "Bodies", value: PLANET_FEATURES.length + 1 } // the planets plus the sun
  ];

  return (
    <section className="hud-panel hud-header">
      <h1 className="hud-title">Song Solar System</h1>
      <p className="hud-status">
        <span className={song ? "status-dot live" : "status-dot"} />
        {song ? "Live" : "Standby"} · {utc} UTC · <span className="hud-signal">{signal}</span>
      </p>

      <dl className="counters">
        {counters.map(counter => (
          <div className="counter" key={counter.label}>
            <dt>{counter.label}</dt>
            <dd>
              {counter.value}
              {counter.unit && <span className="counter-unit">{counter.unit}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
