const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/search", async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ success: false, error: "Query parameter q is required" });
    }

    console.log("Searching:", q);

    const response = await axios.get(
      `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&limit=20`
    );

    const results = response.data.results || [];
    const normalized = results.map((track) => ({
      id: track.trackId,
      title: track.trackName,
      artist: { name: track.artistName },
      album: { cover_medium: track.artworkUrl100 },
      preview: track.previewUrl,
    }));

    res.json({ data: normalized });

  } catch (error) {
    console.log("ERROR:");
    console.log(error.response?.data);
    console.log(error.message);

    res.status(500).json({
      success: false,
      error: error.message,
      details: error.response?.data
    });
  }
});

app.get("/", (req, res) => {
  res.send("Server is running!");
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});