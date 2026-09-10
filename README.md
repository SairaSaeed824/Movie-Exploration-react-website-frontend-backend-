# Movie Exploration Web Application

A full-stack movie exploration platform built with **React, Vite, Node.js, Express, MongoDB, and TMDB**. The application allows users to explore movies, create accounts, authenticate securely, manage favourites and watchlists, and submit personal movie ratings.

## ✨ Features

- 🎬 Browse movies stored in MongoDB
- 🔎 Client-side movie search and filtering
- 👤 User registration and login
- 🔐 JWT-based authentication
- ❤️ Add/remove movies from favourites
- 📋 Add/remove movies from a personal watchlist
- ⭐ Rate movies from 1–5 stars
- 📊 Calculate and store community average ratings
- 🖼️ Movie posters and backdrops sourced from TMDB
- 🤖 Client-side semantic/search utilities using Transformers.js
- ⚡ Fast development workflow with Vite
- 🌐 RESTful backend APIs with Express

## 🧱 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7 |
| Routing | React Router DOM |
| Search | Fuse.js |
| Client-side ML | Transformers.js |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 8 |
| Authentication | JWT + bcryptjs |
| Movie Data | The Movie Database (TMDB) API |
| HTTP/API | Axios / Fetch |
| Middleware | CORS, dotenv |

## 🏗️ System Architecture

```text
                         ┌──────────────────────────┐
                         │        User / Browser    │
                         └────────────┬─────────────┘
                                      │
                                      │ HTTP
                                      ▼
              ┌─────────────────────────────────────────┐
              │          React + Vite Frontend          │
              │                                         │
              │  Pages / Components / Search / State   │
              │  React Router / Fuse.js / UI Logic     │
              └───────────────────┬─────────────────────┘
                                  │
                                  │ REST API
                                  │ JSON + JWT
                                  ▼
              ┌─────────────────────────────────────────┐
              │          Node.js + Express API          │
              │                                         │
              │  Auth       Movie       Favourite       │
              │  Watchlist  Rating      JWT Middleware  │
              └──────────────┬───────────────┬──────────┘
                             │               │
                             │ Mongoose      │ HTTPS API
                             ▼               ▼
                 ┌──────────────────┐   ┌───────────────┐
                 │     MongoDB      │   │     TMDB      │
                 │                  │   │     API       │
                 │ Users            │   │ Movie data    │
                 │ Movies           │   │ Posters       │
                 │ Favourites       │   │ Backdrops     │
                 │ Watchlists       │   └───────────────┘
                 │ Ratings          │
                 └──────────────────┘
```

### Request Flow

1. The user interacts with the React frontend.
2. React sends REST requests to the Express backend.
3. Public endpoints can retrieve movie data without authentication.
4. Protected endpoints receive a JWT in the `Authorization: Bearer <token>` header.
5. Express verifies the JWT before accessing user-specific data.
6. Mongoose reads/writes users and movies in MongoDB.
7. TMDB is used by the seed script to obtain popular movie data.
8. The frontend receives JSON responses and updates the UI.

## 📁 Project Structure

```text
Movie-Exploration-react-website-frontend-backend-/
│
├── movie-exploration/                 # React frontend
│   ├── public/                        # Static assets
│   ├── src/                           # React source code
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── eslint.config.js
│
├── movie-explorer-backend/            # Node/Express backend
│   ├── models/
│   │   ├── Movie.js                   # Movie schema
│   │   └── User.js                    # User schema
│   ├── server.js                      # Express server + REST APIs
│   ├── seedMoviesFromTMDB.js          # TMDB → MongoDB seed script
│   ├── package.json
│   └── .env                           # Local environment variables
│
├── package.json
└── README.md
```

## 🔐 Environment Variables

The backend uses environment variables through `dotenv`. Create a `.env` file inside `movie-explorer-backend/`.

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
TMDB_BEARER_TOKEN=your_tmdb_bearer_token
```

### Variable Description

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWT tokens |
| `TMDB_BEARER_TOKEN` | TMDB API authentication token used by the seed script |

> **Security:** Never commit real API tokens, database passwords, or JWT secrets to GitHub. Keep `.env` in `.gitignore` and use environment variables in deployment.

## 🚀 How to Run Locally

### 1. Prerequisites

Install:

- Node.js 18+ recommended
- npm
- MongoDB Atlas account or a local MongoDB server
- TMDB account/API access if you want to seed movie data
- Git

### 2. Clone the repository

```bash
git clone https://github.com/SairaSaeed824/Movie-Exploration-react-website-frontend-backend-.git
cd Movie-Exploration-react-website-frontend-backend-
```

### 3. Configure the backend

```bash
cd movie-explorer-backend
npm install
```

Create `movie-explorer-backend/.env`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
TMDB_BEARER_TOKEN=your_tmdb_bearer_token
```

### 4. Seed movie data

The seed script retrieves **100 popular movies** from TMDB and inserts them into MongoDB.

```bash
node seedMoviesFromTMDB.js
```

> Running the seed script deletes the existing movie documents before inserting the new dataset. Use it when you intentionally want to refresh the movie collection.

### 5. Start the backend

From `movie-explorer-backend/`:

```bash
node server.js
```

The backend runs on:

```text
http://localhost:5000
```

Test the server with:

```text
GET http://localhost:5000/api/test
```

Expected response:

```json
{
  "message": "Server is working!"
}
```

### 6. Start the frontend

Open a **new terminal**:

```bash
cd movie-exploration
npm install
npm run dev
```

Vite will normally serve the application at:

```text
http://localhost:5173
```

Keep both terminals running:

```text
Terminal 1 → movie-explorer-backend → node server.js
Terminal 2 → movie-exploration       → npm run dev
```

## 🔌 API Overview

Base URL:

```text
http://localhost:5000/api
```

### Public Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/test` | Check whether the server is running |
| `GET` | `/movies` | Retrieve movies from MongoDB |
| `POST` | `/signup` | Register a new user |
| `POST` | `/login` | Authenticate a user and receive a JWT |

### Protected Endpoints

Protected routes require:

```http
Authorization: Bearer <JWT_TOKEN>
```

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/me` | Get the authenticated user's profile |
| `POST` | `/favourite` | Toggle a movie in favourites |
| `GET` | `/watchlist` | Get the authenticated user's watchlist |
| `POST` | `/watchlist` | Toggle a movie in the watchlist |
| `DELETE` | `/watchlist` | Clear the complete watchlist |
| `POST` | `/rate` | Add/update a movie rating |

## 🔐 Authentication Flow

```text
User
 │
 ├── Sign Up / Login
 │
 ▼
Express API
 │
 ├── Validate credentials
 ├── bcrypt password verification/hashing
 └── Generate JWT
 │
 ▼
React stores authentication state
 │
 ├── Send JWT with protected requests
 │
 ▼
JWT Middleware
 │
 ├── Verify token
 └── Attach user ID to request
 │
 ▼
MongoDB
 │
 └── Read / update user data
```

Passwords are hashed with `bcryptjs`; they are not stored as plain text. JWT tokens are used to authenticate protected API requests.

## 🎬 Movie Data Flow

```text
TMDB API
   │
   │ Popular Movies
   ▼
seedMoviesFromTMDB.js
   │
   │ Transform TMDB response
   ▼
MongoDB Movie Collection
   │
   │ GET /api/movies
   ▼
Express Backend
   │
   ▼
React Frontend
   │
   ├── Browse
   ├── Search
   ├── Movie Details
   └── User Interactions
```

The movie schema stores TMDB IDs, titles, overviews, posters, backdrops, release dates, languages, popularity, vote information, genres, application ratings, cast, and director information.

## 🗃️ Database Design

### User Collection

The user model supports:

- Username
- Email
- Hashed password
- Favourite movie IDs
- Watchlist movie IDs
- User ratings mapped to movie IDs

### Movie Collection

The movie model includes:

- `tmdbId`
- `title`
- `overview`
- `posterUrl`
- `backdropUrl`
- `releaseDate`
- `language`
- `popularity`
- `vote_average`
- `vote_count`
- `genre_ids`
- `avgRating`
- `totalRatings`
- `cast`
- `director`
- Timestamps

## 🔎 Search Architecture

The frontend includes `Fuse.js` for fuzzy search and `@xenova/transformers` for client-side transformer-based functionality. This allows the application to support more flexible movie discovery than simple exact-text matching.

## 🧪 Useful Commands

### Frontend

```bash
npm run dev       # Start development server
npm run build     # Create production build
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

### Backend

```bash
npm install       # Install dependencies
node server.js    # Start Express server
node seedMoviesFromTMDB.js  # Refresh movie dataset
```

## ⚠️ Common Issues

### MongoDB connection error

Check that `MONGO_URI` is correct and that your MongoDB Atlas network access allows your development machine.

### JWT errors

Make sure `JWT_SECRET` exists in the backend `.env` file and is the same secret used by the running server.

### TMDB seeding fails

Check `TMDB_BEARER_TOKEN`, internet connectivity, and TMDB API access.

### CORS error

The backend is currently configured for the Vite development origin:

```text
http://localhost:5173
```

If the frontend runs on another origin, update the backend CORS configuration before deployment.

### Frontend cannot reach backend

Make sure both applications are running and that the backend is available at:

```text
http://localhost:5000
```

## 📦 Production Considerations

For deployment:

1. Store secrets in the hosting provider's environment-variable manager.
2. Do not commit `.env` files containing credentials.
3. Configure CORS for the real frontend domain instead of localhost.
4. Use a production MongoDB deployment such as MongoDB Atlas.
5. Build the frontend with `npm run build`.
6. Deploy the frontend and backend separately or behind a reverse proxy.
7. Use HTTPS in production.
8. Use a strong, randomly generated JWT secret.
9. Add rate limiting and additional API validation before exposing authentication endpoints publicly.

## 👩‍💻 Author

**Saira Saeed**

BS Computer Science | Full-Stack Web Development

## 📄 License

This project is intended for educational and portfolio purposes.

## 🙏 Acknowledgements

- [The Movie Database (TMDB)](https://www.themoviedb.org/) for movie data and media metadata.
- React and Vite for the frontend development ecosystem.
- Express and MongoDB for the backend and persistence layer.
