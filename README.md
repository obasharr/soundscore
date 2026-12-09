# SoundScore

SoundScore is a full-stack music rating and review application.
Users can search for songs and albums, read community reviews,
and create accounts to submit and manage their own reviews.

Developed by Owen Basharrah for CIS 435 Project 4.

## Features

- Search for music by song, album, or artist.
- Filter search results by songs or albums.
- View artwork, artist information, and release dates.
- Register, log in, and log out.
- Rate music from 1 to 5 stars.
- Submit optional written reviews.
- Edit and delete your own reviews.
- View personal review history and statistics.
- Discover top-rated music.
- Use the application on desktop and mobile screen sizes.

Each user can submit one review per music item. Reviews remain
stored in MongoDB between sessions.

## Technologies

- Frontend: React, Vite, React Router, Axios, and CSS
- Backend: Node.js and Express
- Database: MongoDB and Mongoose
- Authentication: JSON Web Tokens and bcrypt
- Music information: Deezer API

## Project Structure

```text
soundscore/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
├── database/
├── docs/
└── README.md
```

## Requirements

- Node.js and npm compatible with the included dependencies
- A local MongoDB server or MongoDB Atlas cluster
- Internet access for Deezer requests and music artwork
- MongoDB Compass if importing the supplied JSON data

## Installation

Open a terminal in the main soundscore folder.

Install backend dependencies:

```bash
cd backend
npm ci
```

Install frontend dependencies:

```bash
cd ../frontend
npm ci
```

## Environment Configuration

### Backend

Create a file named .env inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/soundscore
JWT_SECRET=replace_with_a_long_random_secret
DEEZER_URL=https://api.deezer.com
```

- PORT specifies the backend port.
- MONGO_URI identifies the MongoDB deployment and database.
- JWT_SECRET is a private secret used to sign authentication tokens.
- DEEZER_URL specifies the external music API base URL.

For MongoDB Atlas, replace MONGO_URI with your Atlas connection
string. Specify the database containing your imported collections.

### Frontend

Create a file named .env inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

This value must match the backend address and include /api.

Restart the relevant server after changing an environment file.

## Importing the Sample Database

1. Open MongoDB Compass and connect to your MongoDB deployment.
2. Create an empty database named soundscore.
3. Create these collections:
   - users
   - musicitems
   - reviews
4. Open each collection.
5. Select Add Data → Import JSON or CSV file.
6. Import the corresponding file:
   - test.users.json into users
   - test.musicitems.json into musicitems
   - test.reviews.json into reviews
7. Confirm that the documents were imported successfully.
8. Set the backend MONGO_URI to the database used for the import.

Preserve all exported IDs and reference fields. Each review's
userId references a user, and musicItemId references a music item.

These JSON exports contain documents. The backend's Mongoose
models define validation rules and indexes.

The application can also start with an empty database. Register
an account and submit reviews to populate it.

## Running the Application

Start the backend in one terminal:

```bash
cd backend
npm start
```

For backend development with automatic restarts:

```bash
npm run dev
```

Start the frontend in a second terminal:

```bash
cd frontend
npm run dev
```

Open:

```text
http://localhost:5173
```

The backend runs at:

```text
http://localhost:5000
```

The current backend CORS configuration allows the frontend at
http://localhost:5173. Keep that port available when starting Vite.

## Using SoundScore

1. Open the home page.
2. Search for a song, album, or artist.
3. Use the Songs or Albums filter to narrow the results.
4. Select a music card to view details and community reviews.
5. Select Sign Up to register, or Login to use an existing account.
6. Choose a star rating and optionally enter review text.
7. Select Submit Review.
8. Click your username in the navigation bar to open your profile.
9. Use Edit to update a review or Delete to remove it.
10. Select Logout when finished.

Visitors can search and read reviews without an account.
Submitting, editing, and deleting reviews requires authentication.

## Validation and Security

- Usernames must contain 3–30 characters after trimming.
- Email addresses must have a valid format and contain no more
  than 254 characters.
- Passwords must contain at least 8 characters and no more than
  72 UTF-8 bytes.
- Password confirmation must match during registration.
- Ratings must be integers from 1 to 5.
- Review text is limited to 2,000 characters.
- Passwords are hashed with bcrypt before storage.
- JWT authentication protects review-management requests.
- Ownership checks prevent users from modifying other users' reviews.
- Unique indexes prevent duplicate accounts and duplicate reviews
  by the same user for the same music item.

## Database Collections

### users

Stores usernames, email addresses, hashed passwords, and timestamps.

### musicitems

Stores external music IDs, titles, artists, music types,
release dates, artwork URLs, and timestamps.

### reviews

Stores user references, music-item references, ratings,
review text, and timestamps.

## Development Checks

Run frontend lint checks:

```bash
cd frontend
npm run lint
```

Create a frontend production build:

```bash
npm run build
```

The build is generated in frontend/dist.

A production deployment also requires an appropriate frontend
API URL, backend CORS configuration, and hosting configuration
that supports React Router routes.

## Troubleshooting

### Backend cannot connect to MongoDB

Check MONGO_URI and confirm that the database is available.
For Atlas, verify the database credentials and that your current
IP address is allowed.

### Frontend cannot communicate with the backend

Confirm that both servers are running, VITE_API_URL includes
/api, and the frontend is using http://localhost:5173.

### Music search fails

Check the internet connection and DEEZER_URL. Music searches
and detail retrieval depend on Deezer being available.

### Review submission reports an existing review

Each account can review a music item once. Edit the existing
review instead.

### Authentication has expired

Log out and log back in to obtain a new authentication token.

### Imported reviews are missing or have incorrect references

Confirm that all three collections were imported into the
database specified by MONGO_URI and that the original ObjectIds
and reference fields were preserved.

## External Services and Libraries

Music metadata and artwork are retrieved from Deezer.
Third-party packages are listed in the backend and frontend
package.json files.

- Deezer: https://developers.deezer.com/api
- React: https://react.dev/
- Express: https://expressjs.com/
- MongoDB: https://www.mongodb.com/docs/
- Mongoose: https://mongoosejs.com/docs/
- Vite: https://vite.dev/
