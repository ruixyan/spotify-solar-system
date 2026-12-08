// Vercel serverless function: GET /api/features?id=<trackId>
//
// This runs on the server, not in the browser, so the RapidAPI key stays secret.
// The browser asks this function for a song's features, the function adds the key
// and asks RapidAPI, then passes the answer back.
//
// In production Vercel runs this file automatically. During `npm run dev`,
// vite.config.js runs the same function so local and live behave the same.

const HOST = "spotify-audio-features-track-analysis.p.rapidapi.com";
const TRACK_ID = /^[A-Za-z0-9]{22}$/; // Spotify track IDs are 22 letters and numbers

// Sends back a JSON error with a status code
function error(message, status) {
  return Response.json({ error: message }, { status });
}

export async function GET(request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";

  // Only forward real track IDs, so the function can't be used for anything else
  if (!TRACK_ID.test(id)) return error("That isn't a valid Spotify track ID.", 400);

  const key = process.env.RAPIDAPI_KEY;
  if (!key) return error("The server is missing its RAPIDAPI_KEY setting.", 500);

  try {
    const upstream = await fetch(`https://${HOST}/tracks/spotify_audio_features?spotify_track_id=${id}`, {
      headers: { "x-rapidapi-key": key, "x-rapidapi-host": HOST }
    });

    const headers = { "Content-Type": "application/json" };
    // A song's features never change, so let Vercel's CDN keep a good answer for a week.
    // Repeat lookups of the same song then don't use any of the daily RapidAPI requests.
    if (upstream.ok) headers["Cache-Control"] = "public, s-maxage=604800";

    return new Response(await upstream.text(), { status: upstream.status, headers });
  } catch {
    return error("Couldn't reach the audio features service.", 502);
  }
}
