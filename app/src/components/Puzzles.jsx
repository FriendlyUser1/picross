import {
	Button,
	Col,
	Container,
	Form,
	InputGroup,
	Row,
	Table,
} from "react-bootstrap";
import { useEffect, useState } from "react";

import PuzzleTableRow from "./PuzzleTableRow";

async function parseApiResponse(response) {
	const body = await response.json();

	if (!response.ok || !body.success) {
		const message =
			!body.success && body.error?.message
				? body.error.message
				: `Request failed with status ${response.status}`;
		throw new Error(message);
	}

	return body.data;
}

const Puzzles = () => {
	const [puzzles, setPuzzles] = useState([]);
	const [newPuzzleSize, setNewPuzzleSize] = useState("");
	const [newPuzzleName, setNewPuzzleName] = useState("");
	const [newPuzzleId, setNewPuzzleId] = useState("");
	const [sortedCol, setSortedCol] = useState({
		dir: "asc",
		col: "Id",
	});

	useEffect(() => {
		fetch("/api/puzzles")
			.then((res) => parseApiResponse(res))
			.then((data) => setPuzzles(data.puzzles))
			.catch((error) => console.error("Error fetching puzzles:", error));
	}, []);

	const addPuzzle = () => {
		const puzzleIdNumber = Number(newPuzzleId);

		if (!Number.isFinite(puzzleIdNumber)) {
			console.error(
				"Error adding puzzle:",
				new Error("Puzzle id must be a number"),
			);
			return;
		}

		fetch("/api/puzzles/new", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				puzzleId: puzzleIdNumber,
				puzzleName: newPuzzleName,
				puzzleSize: newPuzzleSize,
			}),
		})
			.then((res) => parseApiResponse(res))
			.then((data) => {
				setPuzzles((prev) => [...prev, data.puzzle]);

				// Clear input fields
				setNewPuzzleName("");
				setNewPuzzleId("");
				setNewPuzzleSize("");
			})
			.catch((error) => console.error("Error adding puzzle:", error));
	};

	const completePuzzle = (puzzleId) => {
		fetch(`/api/puzzles/${puzzleId}/complete`, {
			method: "PUT",
		})
			.then((res) => parseApiResponse(res))
			.then(() => {
				setPuzzles((prev) =>
					prev.filter((puzzle) => puzzle.puzzleId !== puzzleId),
				);
			})
			.catch((error) => console.error("Error completing puzzle:", error));
	};

	const handleClick = (by) => {
		let newDir = "asc";
		if (sortedCol.col === by && sortedCol.dir === "asc") newDir = "desc";
		setSortedCol({ dir: newDir, col: by });
	};

	const sortPuzzles = (a, b) => {
		let compared = 0;

		if (sortedCol.col === "Id") compared = a.puzzleId - b.puzzleId;
		else if (sortedCol.col === "Puzzle")
			compared = new Intl.Collator().compare(a.puzzleName, b.puzzleName);
		else if (sortedCol.col === "Size") {
			const getSize = (p) => {
				let match = p.puzzleSize.match(/(\d+) x (\d+)/);
				return parseInt(match[1]) * parseInt(match[2]);
			};

			compared = getSize(a) - getSize(b);
		}

		return sortedCol.dir === "asc" ? compared : -compared;
	};

	return (
		<Container className="puzzleList ">
			<Container className="puzzleForm">
				<Row>
					<Col>
						<InputGroup className="mb-3">
							<Form.Control
								placeholder="Puzzle id"
								type="number"
								value={newPuzzleId}
								onChange={(e) => setNewPuzzleId(e.target.value)}
							/>
						</InputGroup>
					</Col>
					<Col>
						<InputGroup className="mb-3">
							<Form.Control
								placeholder="Puzzle name"
								value={newPuzzleName}
								onChange={(e) => setNewPuzzleName(e.target.value)}
							/>
						</InputGroup>
					</Col>
					<Col>
						<InputGroup className="mb-3">
							<Form.Control
								placeholder="Puzzle size"
								value={newPuzzleSize}
								onChange={(e) => setNewPuzzleSize(e.target.value)}
							/>
						</InputGroup>
					</Col>
					<Col>
						<Button onClick={addPuzzle}>Add puzzle</Button>
					</Col>
				</Row>
			</Container>

			<Table striped bordered>
				<thead>
					<tr>
						<th scope="col" onClick={() => handleClick("Id")}>
							Id
						</th>
						<th scope="col" onClick={() => handleClick("Puzzle")}>
							Puzzle
						</th>
						<th scope="col" onClick={() => handleClick("Size")}>
							Size
						</th>
						<th scope="col">Complete?</th>
					</tr>
				</thead>
				<tbody>
					{puzzles.sort(sortPuzzles).map((puzzle) => (
						<PuzzleTableRow
							key={puzzle.puzzleId}
							puzzle={puzzle}
							complete={completePuzzle}
						/>
					))}
				</tbody>
			</Table>
		</Container>
	);
};

export default Puzzles;
