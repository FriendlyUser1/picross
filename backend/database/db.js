const path = require("path");
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync(path.join(__dirname, "./puzzles.db"));

db.prepare(
	`
		CREATE TABLE IF NOT EXISTS puzzles (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			puzzleId INTEGER,
			puzzleName STRING NOT NULL,
			puzzleSize STRING,
			isCompleted BOOLEAN DEFAULT 0
	)`,
).run();

function addPuzzle(puzzleId, puzzleName, puzzleSize) {
	const stmt = db.prepare(
		"INSERT INTO puzzles (puzzleId, puzzleName, puzzleSize, isCompleted) VALUES (?, ?, ?, ?)",
	);
	const { lastInsertRowid } = stmt.run(puzzleId, puzzleName, puzzleSize, 0);
	return Number(lastInsertRowid);
}

function markAsCompleted(puzzleId) {
	const result = db
		.prepare("UPDATE puzzles SET isCompleted = 1 WHERE puzzleId = ?")
		.run(puzzleId);
	return result.changes;
}

function getIncompletePuzzles() {
	return db
		.prepare(
			"SELECT * FROM puzzles WHERE isCompleted = 0 ORDER BY puzzleId ASC",
		)
		.all();
}

module.exports = { addPuzzle, markAsCompleted, getIncompletePuzzles };
