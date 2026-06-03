# 🎵 Deezer Music Application

A modern music streaming web application built using the MERN stack and the Deezer API. Users can search for songs, explore artists and albums, view album artwork, and listen to song previews through an intuitive and responsive interface.

## 🚀 Features

* 🔍 Search songs by title, artist, or album
* 🎤 View artist information
* 💿 Browse album details
* 🖼️ Display album cover artwork
* ▶️ Play 30-second song previews
* 📱 Responsive design for desktop and mobile devices
* ⚡ Fast and interactive user experience

## 🛠️ Tech Stack

### Frontend

* React.js
* Axios
* CSS

### Backend

* Node.js
* Express.js

### API

* Deezer API

## 📂 Project Structure

```bash
Deezer-Music-Application/
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## ⚙️ Installation

### Clone the Repository

```bash
git clone https://github.com/Limbani99/Deezer-Music-Application.git
cd Deezer-Music-Application
```

### Install Frontend Dependencies

```bash
cd client
npm install
```

### Install Backend Dependencies

```bash
cd ../server
npm install
```

## ▶️ Running the Application

### Start Backend Server

```bash
npm start
```

Server runs on:

```bash
http://localhost:5000
```

### Start Frontend

```bash
cd ../client
npm start
```

Frontend runs on:

```bash
http://localhost:3000
```

## 🔗 API Endpoint

### Search Songs

```http
GET /api/search?q=song-name
```

Example:

```http
GET /api/search?q=Kesariya
```

## 📸 Screenshots

Add screenshots of your application here.

### Home Page

![Home Page](screenshots/home.png)

### Search Results

![Search Results](screenshots/search.png)

## 🎯 Future Enhancements

* User Authentication
* Playlist Management
* Favorite Songs
* Lyrics Integration
* Dark Mode
* Recently Played Songs
* Trending Music Section

## 🤝 Contributing

Contributions are welcome. Feel free to fork the repository and submit a pull request.

## 📄 License

This project is licensed under the MIT License.

---

⭐ If you found this project useful, please consider giving it a star on GitHub.
