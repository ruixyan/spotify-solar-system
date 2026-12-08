// Module: reads a Spotify track ID out of whatever the user pasted.
// Pure: no imports, no globals, same input always gives the same output.

// Spotify track IDs are always 22 letters and numbers
const TRACK_ID = /^[A-Za-z0-9]{22}$/;

/**
 * Pulls the track ID out of a link, a spotify:track: URI, or a bare ID.
 * Examples:
 *   "https://open.spotify.com/track/0Rt3ejQiStGoqH7yQDXSQl?si=abc" → "0Rt3ejQiStGoqH7yQDXSQl"
 *   "spotify:track:0Rt3ejQiStGoqH7yQDXSQl"                        → "0Rt3ejQiStGoqH7yQDXSQl"
 *   "hello"                                                       → null
 * @param {string} input
 * @returns {string|null} the 22-character ID, or null if there isn't one
 */
export function extractTrackId(input) {
  const text = String(input ?? "").trim();
  const match = text.match(/track[/:]([A-Za-z0-9]+)/);
  const candidate = match ? match[1] : text;
  return TRACK_ID.test(candidate) ? candidate : null;
}
