import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "@fontsource-variable/outfit";
import "./style.css";
import "./components/visual/visual.css";
import "./components/visual/workspace.css";
import { Shell } from "./components/layout/Shell";
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <Shell />
  </HashRouter>,
);
