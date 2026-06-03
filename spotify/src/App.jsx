import { useState } from "react";
import axios from "axios";

function App() {
  const [query, setQuery] = useState("");
  const [songs, setSongs] = useState([]);
  const [selectedSong, setSelectedSong] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchSongs = async () => {
    const searchTerm = query.trim();

    if (!searchTerm) {
      setSongs([]);
      setSelectedSong(null);
      setError("Please enter a search term.");
      return;
    }

    setLoading(true);
    setError("");
    setSelectedSong(null);

    try {
      const res = await axios.get(
        `http://localhost:5000/api/search?q=${encodeURIComponent(searchTerm)}`
      );

      const results = res.data?.data || [];
      setSongs(results);

      if (!results.length) {
        setError("No songs found for that search.");
      }
    } catch (err) {
      console.error(err);
      setSongs([]);
      setSelectedSong(null);
      setError(
        err.response?.data?.error || err.message || "Unable to fetch songs."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSongSelect = (song) => {
    setSelectedSong(song);
  };

  return (
    <div>
      <h1>Music Search</h1>

      <input
        type="text"
        placeholder="Search song..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            searchSongs();
          }
        }}
      />

      <button onClick={searchSongs}>Search</button>

      {loading && <p>Loading songs...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && songs.length === 0 && (
        <p>Enter a query and click Search to load songs.</p>
      )}

      {selectedSong && (
        <div style={{ marginTop: 20, padding: 16, border: "1px solid #ccc" }}>
          <h2>Now playing</h2>
          <p>
            <strong>{selectedSong.title}</strong> by {selectedSong.artist?.name}
          </p>
          <audio controls autoPlay src={selectedSong.preview}>
            <source src={selectedSong.preview} type="audio/mpeg" />
            Your browser does not support the audio element.
          </audio>
        </div>
      )}

      {songs.length > 0 &&
        songs.map((song) => (
          <div
            key={song.id}
            onClick={() => handleSongSelect(song)}
            style={{
              cursor: "pointer",
              padding: 16,
              borderBottom: "1px solid #eee",
              display: "flex",
              gap: 16,
              alignItems: "center",
            }}
          >
            <img
              src={song.album?.cover_medium}
              alt={song.title}
              width={100}
              height={100}
            />

            <div>
              <h3 style={{ margin: 0 }}>{song.title}</h3>
              <p style={{ margin: "4px 0" }}>{song.artist?.name}</p>
              <button type="button">Play</button>
            </div>
          </div>
        ))}
    </div>
  );
}

export default App;