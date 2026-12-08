// Module: a small saved-results store, so a song looked up once doesn't use
// another API request. The storage (e.g. localStorage) is passed in rather than
// read from a global, so this works with any storage and is easy to test.

/**
 * @param {Storage} storage  anything with getItem/setItem, e.g. window.localStorage
 * @param {string} prefix    added to every key so our entries are easy to find
 * @returns {{ get: (key: string) => any, set: (key: string, value: any) => boolean }}
 */
export function createCache(storage, prefix = "song-solar-system:") {
  return {
    // Returns the saved value, or null if there isn't one (or storage is blocked)
    get(key) {
      try {
        const saved = storage.getItem(prefix + key);
        return saved ? JSON.parse(saved) : null;
      } catch {
        return null;
      }
    },
    // Returns true if it saved, false if storage is full or blocked
    set(key, value) {
      try {
        storage.setItem(prefix + key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    }
  };
}
