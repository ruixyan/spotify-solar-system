// The Spotify link form, with validation.
// It uses the browser's Constraint Validation API: setCustomValidity() sets an
// error message and reportValidity() shows it in the browser's own bubble.
import { useRef, useState } from "react";
import { extractTrackId } from "../modules/trackId";

const INVALID_MESSAGE = "Paste a Spotify track link, like https://open.spotify.com/track/…";

export default function SongForm({ onSearch }) {
  const [input, setInput] = useState("");
  const inputRef = useRef(); // direct access to the <input> element

  function handleChange(event) {
    setInput(event.target.value);
    event.target.setCustomValidity(""); // clear the error while the user edits
  }

  function handleSubmit(event) {
    event.preventDefault(); // stop the page from reloading
    if (!extractTrackId(input)) {
      inputRef.current.setCustomValidity(INVALID_MESSAGE);
      inputRef.current.reportValidity();
      return;
    }
    onSearch(input);
  }

  return (
    <form className="song-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="track-input">Spotify track link or ID</label>
      <input
        ref={inputRef}
        id="track-input"
        type="text"
        placeholder="https://open.spotify.com/track/..."
        value={input}
        onChange={handleChange}
        required
      />
      <button type="submit">Look up</button>
    </form>
  );
}
