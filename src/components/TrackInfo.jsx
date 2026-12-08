// The song's cover art and title (from Spotify oEmbed, or a sample's name)
export default function TrackInfo({ track }) {
  if (!track) return <h2 className="song-name">No song yet</h2>;

  return (
    <div className="track">
      {track.cover && (
        <img className="cover" src={track.cover} alt={`Cover art for ${track.title}`} />
      )}
      <h2 className="song-name">{track.title}</h2>
    </div>
  );
}
