import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./houseStyle.css";
import { installRefJump } from "./lib/clauseJump";

// a cross-reference in a contract can be clicked to jump to its clause
installRefJump();

createRoot(document.getElementById("root")!).render(<App />);
