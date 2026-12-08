// Module: turns the API's raw response into the clean shape the rest of the app uses.
// Pure: no imports, no globals, never changes its input, always returns a new object.

// Spotify numbers keys 0–11 starting at C. This API sends names, so we map them back.
const KEY_NUMBERS = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };

// The fields the app reads. Anything else in the response is dropped.
const NUMBER_FIELDS = [
  "mode", "tempo", "time_signature", "energy", "valence", "danceability",
  "acousticness", "instrumentalness", "speechiness", "liveness", "loudness"
];

/**
 * @param {object} raw  the response from fetchAudioFeatures
 * @returns {object} { key: 0–11 or -1, mode: 0|1, tempo, energy, … } all as numbers
 */
export function parseFeatures(raw) {
  // Some versions of the API wrap the values in audio_features
  const source = raw?.audio_features ?? raw ?? {};

  const clean = {};
  for (const field of NUMBER_FIELDS) {
    // Some values come back as text, like "-5.4", so convert every one to a number
    const value = Number(source[field]);
    clean[field] = Number.isFinite(value) ? value : 0;
  }

  // The key arrives as a name like "G" (or sometimes already a number)
  const key = source.key;
  if (typeof key === "number") clean.key = key;
  else clean.key = KEY_NUMBERS[String(key).trim()] ?? -1; // -1 = not detected

  return clean;
}
