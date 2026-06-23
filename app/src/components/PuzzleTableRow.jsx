import FormCheck from "react-bootstrap/FormCheck";

const PuzzleTableRow = ({ puzzle, complete }) => {
	const puzzleUrl = `https://puzzlemadness.co.uk/picross/${puzzle.puzzleId}`;

	return (
		<tr>
			<th scope="row">{puzzle.puzzleId}</th>

			<td>
				<a href={puzzleUrl} target="_blank">
					{puzzle.puzzleName}
				</a>
			</td>

			<td>{puzzle.puzzleSize}</td>

			<td>
				<FormCheck
					data-bs-theme="light"
					onChange={() => complete(puzzle.puzzleId)}
				></FormCheck>
			</td>
		</tr>
	);
};

export default PuzzleTableRow;
