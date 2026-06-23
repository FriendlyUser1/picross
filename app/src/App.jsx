import "./styles/main.css";

import Container from "react-bootstrap/Container";
import Puzzles from "./components/Puzzles";

const App = () => (
	<Container className="p-3">
		<Puzzles />
	</Container>
);

export default App;
