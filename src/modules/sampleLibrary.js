// Module: loads the local sample library (a JSON file in /public) with fetch.
// Lets the app run and be tested without using any API requests.

/**
 * @param {string} url  where samples.json is served, e.g. "/samples.json"
 * @returns {Promise<Array<{id: string, title: string, note: string, features: object}>>}
 */
export async function fetchSampleLibrary(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Couldn't load the sample library (${response.status})`);
  }
  const data = await response.json();
  return Array.isArray(data.samples) ? data.samples : [];
}
