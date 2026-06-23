# Picross

## Simple picross manager for PuzzleMadness

This project is a simple picross manager for PuzzleMadness. It allows you to scrape puzzles from the website and store them in a local database.

The web display is a list of all uncompleted puzzles at time of scraping, with their sizes and the link, and you can mark them as completed.

Built with Node.js, Express, and React.

## Usage

1. Log in to PuzzleMadness and copy your `token` and `userid` cookies.
2. Copy the format of `.env.example` to `.env` and paste your cookies there. You can also configure the ports for the backend and frontend servers.
3. Run `npm install`.
4. Run `npm run scrape` to scrape the puzzles and store them in the database.
5. Run `npm start`.
6. Open your browser to `http://localhost:3000` (or your custom port) to view the application.
