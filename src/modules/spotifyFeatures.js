// Module: asks for one song's audio features.
// It calls our own server function (api/features.js) instead of RapidAPI directly,
// so the API key never appears in the browser. The endpoint is passed in, not
// read from a global, and the raw response is returned; parseFeatures.js cleans it.

/**
 * @param {string} trackId   22-character Spotify track ID
 * @param {string} endpoint  where the server function lives, e.g. "/api/features"
 * @returns {Promise<object>} the API's JSON response, unchanged
 */
export async function fetchAudioFeatures(trackId, endpoint) {
  const response = await fetch(`${endpoint}?id=${encodeURIComponent(trackId)}`);

  // fetch doesn't throw on 404 or 429, so check the status ourselves
  if (!response.ok) {
    if (response.status === 429) {
      throw new Error("Daily request limit reached. Try the sample library instead.");
    }
    // Our server function explains other problems in an { error } message
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? `Audio features request failed (${response.status})`);
  }
  return response.json();
}
