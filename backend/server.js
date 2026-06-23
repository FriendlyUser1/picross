const express = require("express");
const cors = require("cors");
const db = require("./database/db");
const path = require("path");
require("dotenv").config({
	path: path.join(__dirname, "../.env"),
	quiet: true,
});

const port = process.env.BACKEND_PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());

function sendError(res, statusCode, message) {
	res.status(statusCode).json({
		success: false,
		error: { message },
	});
}

app.post("/api/puzzles/new", (req, res) => {
	const { puzzleId, puzzleName, puzzleSize } = req.body;
	if (puzzleId === undefined || !puzzleName) {
		sendError(res, 400, "puzzleId and puzzleName are required");
		return;
	}

	try {
		const id = db.addPuzzle(puzzleId, puzzleName, puzzleSize);
		res.status(201).json({
			success: true,
			data: {
				id,
				puzzle: { puzzleId, puzzleName, puzzleSize, isCompleted: false },
			},
		});
	} catch (error) {
		console.error("Error adding puzzle:", error);
		sendError(res, 500, "Error adding puzzle");
	}
});

app.put("/api/puzzles/:puzzleId/complete", (req, res) => {
	const puzzleId = req.params.puzzleId;

	try {
		const updatedRows = db.markAsCompleted(puzzleId);
		if (updatedRows === 0) {
			sendError(res, 404, "Puzzle not found");
			return;
		}

		res.status(200).json({
			success: true,
			data: { puzzleId: Number(puzzleId), updatedRows },
		});
	} catch (error) {
		console.error("Error marking puzzle as completed:", error);
		sendError(res, 500, "Error marking puzzle as completed");
	}
});

app.get("/api/puzzles", (req, res) => {
	try {
		const puzzles = db.getIncompletePuzzles();
		res.status(200).json({ success: true, data: { puzzles } });
	} catch (error) {
		console.error("Error retrieving puzzles:", error);
		sendError(res, 500, "Error retrieving puzzles");
	}
});

app.get("/", (req, res) => {
	res.sendFile(path.join(__dirname, "../public/index.html"));
});

app.listen(port, () => {
	console.log(`Server running on http://localhost:${port}`);
});
