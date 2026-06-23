const axios = require("axios");
const cheerio = require("cheerio");
const { DatabaseSync } = require("node:sqlite");
const { existsSync, unlinkSync } = require("node:fs");
const path = require("node:path");

require("dotenv").config({
	path: path.join(__dirname, "../.env"),
	quiet: true,
});

const dbPath = path.join(__dirname, "puzzles.db");

if (existsSync(dbPath)) {
	unlinkSync(dbPath);
}

const db = new DatabaseSync(dbPath);

db.prepare(
	`CREATE TABLE puzzles (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			puzzleId INTEGER NOT NULL UNIQUE,
			puzzleName STRING NOT NULL,
			puzzleSize STRING NOT NULL,
			isCompleted BOOLEAN DEFAULT 0)`,
).run();

const url = "https://puzzlemadness.co.uk/picross";

// Set cookies (token and userid)
const cookies = {
	token: process.env.TOKEN,
	userid: process.env.USERID,
};

// Send the request and scrape the data
axios
	.get(url, {
		headers: {
			Cookie: `token=${cookies.token}; userid=${cookies.userid}`,
		},
	})
	.then((response) => {
		const html = response.data;

		const $ = cheerio.load(html);

		const idRegex = new RegExp(/picross\/(\d+)\//);

		// Select all <td> elements with class
		$(".picross-puzzle-list__puzzle-title").each((_, element) => {
			// Check no <img> tick
			const tick = $(element).find("img");
			if (!tick.length) {
				const link = $(element).find("a");
				if (link.length && link.attr("href")) {
					const puzzleID = parseInt(idRegex.exec(link.attr("href"))[1]);

					let check = db.prepare(`SELECT * FROM puzzles WHERE puzzleId = ?`);
					if (check.get(puzzleID)) return;

					let stmt = db.prepare(
						`INSERT INTO puzzles (puzzleId, puzzleName, puzzleSize, isCompleted) VALUES (?,?,?,?)`,
					);

					stmt.run(
						puzzleID,
						link.text().trim(),
						$(element)
							.parent()
							.find(".picross-puzzle-list__puzzle-size")
							.text(),
						0,
					);
				}
			}
		});
	});
