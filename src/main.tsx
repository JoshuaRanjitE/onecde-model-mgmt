import { createRoot } from "react-dom/client";
import { Root } from "@stratakit/foundations";
import App from "./App.tsx";
import "./legacy/wireframe.css";
import "./legacy/theme.css";

createRoot(document.getElementById("root")!).render(
  <Root colorScheme="light" density="dense" unstable_accentColor="cobalt">
    <App />
  </Root>,
);
