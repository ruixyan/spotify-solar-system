// Module: gets a song's title and cover art from Spotify's oEmbed service
// (the one Spotify uses for link previews). No API key needed.

/**
 * @param {string} trackId  22-character Spotify track ID
 * @returns {Promise<{title: string, cover: string|null}>}
 */
export async function fetchTrackInfo(trackId) {
  const trackUrl = `https://open.spotify.com/track/${trackId}`;
  const response = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(trackUrl)}`);
  if (!response.ok) {
    throw new Error(`Couldn't load the song name (${response.status})`);
  }
  const data = await response.json();
  // The response has more fields (html, provider_name…); we only need these two
  return { title: data.title, cover: data.thumbnail_url ?? null };
}
