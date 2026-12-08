// Everything about the song's data that isn't an API call:
// key names, which features exist, how to display them,
// and the shared numbers the scene and the HUD both use.

// Spotify numbers keys 0–11 starting at C
export const KEY_NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

// This API sends the key as a name like "G" or "C#", so this turns names into numbers
export const KEY_NUMBERS = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };

// Every feature: the field name in the API response, its label, and, for the
// 0–1 scores that become planets, the planet's color and what the value means
export const FEATURES = [
  { field: "key", label: "Key" },
  { field: "mode", label: "Mode" },
  { field: "tempo", label: "Tempo" },
  { field: "time_signature", label: "Time signature" },
  { field: "energy", label: "Energy", color: "#ff6b4a",
    description: "How intense and active the song feels. Metal is high, a lullaby is low." },
  { field: "valence", label: "Valence", color: "#ffd23f",
    description: "How positive it sounds. High is happy or euphoric; low is sad or tense." },
  { field: "danceability", label: "Danceability", color: "#ff4fa3",
    description: "How suited it is to dancing, from a steady beat and regular rhythm." },
  { field: "acousticness", label: "Acousticness", color: "#8bd17c",
    description: "How likely it is acoustic (unplugged instruments) rather than electronic." },
  { field: "instrumentalness", label: "Instrumentalness", color: "#4fc3f7",
    description: "How likely it has no vocals. Above 50% is probably instrumental." },
  { field: "speechiness", label: "Speechiness", color: "#b388ff",
    description: "How much of it is spoken words. Above 66% is likely talk; 33–66% may be rap." },
  { field: "liveness", label: "Liveness", color: "#e0e0e0",
    description: "How likely it was recorded live with an audience. Above 80% is probably live." },
  { field: "loudness", label: "Loudness" }
];

// Only the features with a color become planets
export const PLANET_FEATURES = FEATURES.filter(feature => feature.color);

export const SUN_DESCRIPTION =
  "The song itself. Its color is the musical key, its glow is the energy, and it pulses once per beat.";

// Features above this value get a ring
export const RING_THRESHOLD = 0.6;

// Distance from the sun for planet number "index" (0 = innermost)
export function orbitRadius(index) {
  return 3.5 + index * 1.6;
}

// Turning speed in radians per second: faster songs orbit faster,
// and outer planets move slower, like a real solar system
export function orbitSpeed(radius, tempo) {
  return ((tempo / 60) * 0.8) / radius;
}

// Seconds for one full orbit (a full circle is 2π radians)
export function orbitPeriod(radius, tempo) {
  return (Math.PI * 2) / orbitSpeed(radius, tempo);
}

// How many asteroids to show: louder songs = more.
// Loudness is usually between -20 dB (quiet) and 0 dB (loud).
export const MAX_ASTEROIDS = 1500;
export function asteroidCount(loudness) {
  const clamped = Math.min(0, Math.max(-20, loudness));
  return Math.round(150 + ((clamped + 20) / 20) * (MAX_ASTEROIDS - 150));
}

// Turns a raw value into readable text, e.g. 0.76 → "76%"
export function formatValue(field, value) {
  if (value === undefined || value === null) return "—";
  if (field === "key") return KEY_NAMES[value] ?? "Not detected";
  if (field === "mode") return value === 1 ? "Major" : "Minor";
  if (field === "tempo") return `${Math.round(value)} BPM`;
  if (field === "time_signature") return `${value} beats per bar`;
  if (field === "loudness") return `${value.toFixed(1)} dB`;
  return `${Math.round(value * 100)}%`; // everything else is a 0–1 score
}
