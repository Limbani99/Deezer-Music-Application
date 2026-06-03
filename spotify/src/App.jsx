import { useState, useEffect, useRef } from "react";
import axios from "axios";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Search,
  Heart,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Home,
  Music,
  Library,
  AlertCircle,
  Headphones,
  Disc
} from "lucide-react";

function App() {
  const [query, setQuery] = useState("");
  const [songs, setSongs] = useState([]);
  const [selectedSong, setSelectedSong] = useState(null);
  const [currentPlayList, setCurrentPlayList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("home");

  // Liked songs state (persistent)
  const [likedSongs, setLikedSongs] = useState(() => {
    try {
      const saved = localStorage.getItem("spotify_liked_songs");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Player controls state
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isLoop, setIsLoop] = useState(false);

  const audioRef = useRef(null);

  // Sync liked songs to localStorage
  useEffect(() => {
    localStorage.setItem("spotify_liked_songs", JSON.stringify(likedSongs));
  }, [likedSongs]);

  // Load default "Hits" on mount for Home tab
  useEffect(() => {
    const fetchDefaultSongs = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(
          `http://localhost:5000/api/search?q=${encodeURIComponent("Hits")}`
        );
        const results = res.data?.data || [];
        setSongs(results);
        setCurrentPlayList(results);
      } catch (err) {
        console.error("Error loading default songs:", err);
        setError("Unable to load trending songs. Is the server running?");
      } finally {
        setLoading(false);
      }
    };
    fetchDefaultSongs();
  }, []);

  // Handle play/pause, media sources, volume change
  useEffect(() => {
    if (selectedSong && audioRef.current) {
      audioRef.current.src = selectedSong.preview;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch((err) => console.log("Playback error:", err));
      }
    }
  }, [selectedSong]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        if (selectedSong) {
          audioRef.current.play().catch((err) => console.log("Playback error:", err));
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Search function
  const searchSongs = async () => {
    const searchTerm = query.trim();
    if (!searchTerm) {
      setError("Please enter a search term.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await axios.get(
        `http://localhost:5000/api/search?q=${encodeURIComponent(searchTerm)}`
      );
      const results = res.data?.data || [];
      setSongs(results);
      setCurrentPlayList(results);
      if (!results.length) {
        setError("No songs found for that search.");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || "Unable to fetch songs.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    searchSongs();
    setActiveTab("search");
  };

  // Playback control helpers
  const handleSongSelect = (song, playlist) => {
    setSelectedSong(song);
    setCurrentPlayList(playlist || songs);
    setIsPlaying(true);
  };

  const handleNext = () => {
    if (currentPlayList.length === 0 || !selectedSong) return;

    let nextIndex = 0;
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * currentPlayList.length);
    } else {
      const currentIndex = currentPlayList.findIndex((s) => s.id === selectedSong.id);
      nextIndex = (currentIndex + 1) % currentPlayList.length;
    }
    setSelectedSong(currentPlayList[nextIndex]);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    if (currentPlayList.length === 0 || !selectedSong) return;

    const currentIndex = currentPlayList.findIndex((s) => s.id === selectedSong.id);
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = currentPlayList.length - 1;
    }
    setSelectedSong(currentPlayList[prevIndex]);
    setIsPlaying(true);
  };

  const toggleLike = (song) => {
    setLikedSongs((prev) => {
      const isLiked = prev.some((s) => s.id === song.id);
      if (isLiked) {
        return prev.filter((s) => s.id !== song.id);
      } else {
        return [...prev, song];
      }
    });
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleSeek = (e) => {
    const seekTime = parseFloat(e.target.value);
    setProgress(seekTime);
    if (audioRef.current) {
      audioRef.current.currentTime = seekTime;
    }
  };

  const handleEnded = () => {
    if (isLoop) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch((err) => console.log(err));
      }
    } else {
      handleNext();
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (val > 0) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const activeSongLiked = selectedSong
    ? likedSongs.some((s) => s.id === selectedSong.id)
    : false;

  return (
    <div className="app-container">
      {/* HTML5 Audio Node */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />

      <div className="app-body">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="logo-container">
            <Disc className="logo-icon" size={28} />
            <span className="logo-text">Deezer Player</span>
          </div>

          <nav className="sidebar-menu">
            <li
              className={`menu-item ${activeTab === "home" ? "active" : ""}`}
              onClick={() => setActiveTab("home")}
            >
              <Home className="menu-item-icon" size={20} />
              <span>Home</span>
            </li>
            <li
              className={`menu-item ${activeTab === "search" ? "active" : ""}`}
              onClick={() => setActiveTab("search")}
            >
              <Search className="menu-item-icon" size={20} />
              <span>Search</span>
            </li>
            <li
              className={`menu-item ${activeTab === "likes" ? "active" : ""}`}
              onClick={() => setActiveTab("likes")}
            >
              <Heart className="menu-item-icon" size={20} />
              <span>Liked Songs</span>
            </li>
          </nav>

          <div className="sidebar-divider"></div>

          <div className="library-section">
            <span className="library-title">Your Playlists</span>
            <li className="menu-item">
              <Library className="menu-item-icon" size={18} />
              <span>My Mix</span>
            </li>
            <li className="menu-item">
              <Library className="menu-item-icon" size={18} />
              <span>Chill Vibes</span>
            </li>
          </div>
        </aside>

        {/* Main Panel */}
        <main className="main-content">
          {/* Header */}
          <header className="header">
            <form onSubmit={handleSearchSubmit} className="search-bar-container">
              <Search className="search-icon" size={18} />
              <input
                type="text"
                placeholder="Search artists, tracks..."
                className="search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </form>

            <div className="user-profile">
              <div className="user-avatar">U</div>
              <span className="user-name">Guest User</span>
            </div>
          </header>

          {/* Tab Views */}
          <div className="page-container">
            {activeTab === "home" && (
              <div className="home-view">
                <div className="hero-banner">
                  <div className="hero-overlay"></div>
                  <span className="hero-tag">Trending Now</span>
                  <h1 className="hero-title">Experience the Rhythm of Today</h1>
                  <p className="hero-desc">
                    Explore curated hits, find your mood, and discover fresh audio previews instantly.
                  </p>
                </div>

                <div className="section-header">
                  <h2 className="section-title">
                    <Headphones size={22} className="logo-icon" />
                    Trending Hits
                  </h2>
                </div>

                {loading && (
                  <div className="state-container">
                    <div className="loader"></div>
                    <p>Loading trending tracks...</p>
                  </div>
                )}

                {error && (
                  <div className="state-container">
                    <AlertCircle className="state-icon" size={32} style={{ color: "#ef4444" }} />
                    <p style={{ color: "#ef4444" }}>{error}</p>
                  </div>
                )}

                {!loading && !error && songs.length === 0 && (
                  <div className="state-container">
                    <Music className="state-icon" size={32} />
                    <p>No tracks loaded. Try searching above!</p>
                  </div>
                )}

                {!loading && !error && songs.length > 0 && (
                  <div className="songs-grid">
                    {songs.map((song) => (
                      <div
                        key={song.id}
                        className={`song-card ${selectedSong?.id === song.id ? "active" : ""}`}
                        onClick={() => handleSongSelect(song, songs)}
                      >
                        <div className="song-card-artwork">
                          <img
                            src={song.album?.cover_medium}
                            alt={song.title}
                            className="song-card-img"
                          />
                          <div className="song-card-play-overlay">
                            <button className="song-card-play-btn">
                              {selectedSong?.id === song.id && isPlaying ? (
                                <Pause size={20} fill="currentColor" />
                              ) : (
                                <Play size={20} fill="currentColor" />
                              )}
                            </button>
                          </div>
                        </div>
                        <h3 className="song-card-title">{song.title}</h3>
                        <p className="song-card-artist">{song.artist?.name}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "search" && (
              <div className="search-view">
                <h2 className="section-title">Search Results</h2>

                {loading && (
                  <div className="state-container">
                    <div className="loader"></div>
                    <p>Searching tracks...</p>
                  </div>
                )}

                {error && (
                  <div className="state-container">
                    <AlertCircle className="state-icon" size={32} style={{ color: "#ef4444" }} />
                    <p style={{ color: "#ef4444" }}>{error}</p>
                  </div>
                )}

                {!loading && !error && songs.length === 0 && (
                  <div className="state-container">
                    <Search className="state-icon" size={32} />
                    <p>Use the search bar above to look up music.</p>
                  </div>
                )}

                {!loading && !error && songs.length > 0 && (
                  <div className="song-list-container">
                    {songs.map((song, index) => (
                      <div
                        key={song.id}
                        className={`song-list-row ${selectedSong?.id === song.id ? "active" : ""}`}
                        onClick={() => handleSongSelect(song, songs)}
                      >
                        <div className="song-list-actions" style={{ justifyContent: "flex-start" }}>
                          {selectedSong?.id === song.id && isPlaying ? (
                            <div className="playing-indicator">
                              <div className="playing-bar"></div>
                              <div className="playing-bar"></div>
                              <div className="playing-bar"></div>
                              <div className="playing-bar"></div>
                            </div>
                          ) : (
                            <span className="song-list-number">{index + 1}</span>
                          )}
                        </div>

                        <img
                          src={song.album?.cover_medium}
                          alt={song.title}
                          className="song-list-thumb"
                        />

                        <div className="song-list-info">
                          <span className="song-list-title">{song.title}</span>
                          <span className="song-list-artist">{song.artist?.name}</span>
                        </div>

                        <div className="song-list-album">
                          <span>Single / Album</span>
                        </div>

                        <div className="song-list-actions">
                          <button
                            type="button"
                            className={`action-btn ${likedSongs.some((s) => s.id === song.id) ? "liked" : ""
                              }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLike(song);
                            }}
                          >
                            <Heart
                              size={16}
                              fill={likedSongs.some((s) => s.id === song.id) ? "currentColor" : "none"}
                            />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "likes" && (
              <div className="likes-view">
                <h2 className="section-title">
                  <Heart size={22} fill="var(--accent-color)" stroke="var(--accent-color)" />
                  Your Liked Songs
                </h2>

                {likedSongs.length === 0 ? (
                  <div className="state-container">
                    <Heart className="state-icon" size={32} />
                    <p>No favorited tracks yet. Double-click heart icons to add songs here!</p>
                  </div>
                ) : (
                  <div className="song-list-container">
                    {likedSongs.map((song, index) => (
                      <div
                        key={song.id}
                        className={`song-list-row ${selectedSong?.id === song.id ? "active" : ""}`}
                        onClick={() => handleSongSelect(song, likedSongs)}
                      >
                        <div className="song-list-actions" style={{ justifyContent: "flex-start" }}>
                          {selectedSong?.id === song.id && isPlaying ? (
                            <div className="playing-indicator">
                              <div className="playing-bar"></div>
                              <div className="playing-bar"></div>
                              <div className="playing-bar"></div>
                              <div className="playing-bar"></div>
                            </div>
                          ) : (
                            <span className="song-list-number">{index + 1}</span>
                          )}
                        </div>

                        <img
                          src={song.album?.cover_medium}
                          alt={song.title}
                          className="song-list-thumb"
                        />

                        <div className="song-list-info">
                          <span className="song-list-title">{song.title}</span>
                          <span className="song-list-artist">{song.artist?.name}</span>
                        </div>

                        <div className="song-list-album">
                          <span>Single / Album</span>
                        </div>

                        <div className="song-list-actions">
                          <button
                            type="button"
                            className="action-btn liked"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLike(song);
                            }}
                          >
                            <Heart size={16} fill="currentColor" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Bottom Now Playing Bar */}
      <footer className="player-bar">
        {/* Left Track Info */}
        <div className="player-track-info">
          {selectedSong ? (
            <>
              <img
                src={selectedSong.album?.cover_medium}
                alt={selectedSong.title}
                className="player-artwork"
              />
              <div className="player-meta">
                <span className="player-title">{selectedSong.title}</span>
                <span className="player-artist">{selectedSong.artist?.name}</span>
              </div>
              <button
                type="button"
                className={`action-btn ${activeSongLiked ? "liked" : ""}`}
                onClick={() => toggleLike(selectedSong)}
              >
                <Heart size={16} fill={activeSongLiked ? "currentColor" : "none"} />
              </button>
            </>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                className="player-artwork"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <Music size={20} />
              </div>
              <div className="player-meta">
                <span className="player-title">No track selected</span>
                <span className="player-artist">Choose a song to play</span>
              </div>
            </div>
          )}
        </div>

        {/* Center Playback Controls */}
        <div className="player-controls-container">
          <div className="player-buttons">
            <button
              className={`player-btn ${isShuffle ? "active" : ""}`}
              onClick={() => setIsShuffle(!isShuffle)}
              title="Shuffle"
            >
              <Shuffle size={16} />
            </button>

            <button className="player-btn" onClick={handlePrev} title="Previous">
              <SkipBack size={18} fill="currentColor" />
            </button>

            <button
              className="player-btn player-btn-play"
              onClick={() => setIsPlaying(!isPlaying)}
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            </button>

            <button className="player-btn" onClick={handleNext} title="Next">
              <SkipForward size={18} fill="currentColor" />
            </button>

            <button
              className={`player-btn ${isLoop ? "active" : ""}`}
              onClick={() => setIsLoop(!isLoop)}
              title="Loop"
            >
              <Repeat size={16} />
            </button>
          </div>

          <div className="player-progress-bar">
            <span className="progress-time">{formatTime(progress)}</span>
            <div className="slider-container">
              <input
                type="range"
                className="slider-input"
                min={0}
                max={duration || 100}
                value={progress}
                onChange={handleSeek}
              />
              <div
                className="slider-fill"
                style={{ width: `${(progress / (duration || 1)) * 100}%` }}
              ></div>
            </div>
            <span className="progress-time">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right Utility Options */}
        <div className="player-utilities">
          <div className="volume-container">
            <button className="player-btn" onClick={toggleMute} title={isMuted ? "Unmute" : "Mute"}>
              {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <div className="slider-container">
              <input
                type="range"
                className="slider-input"
                min={0}
                max={1}
                step={0.01}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
              />
              <div
                className="slider-fill"
                style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;