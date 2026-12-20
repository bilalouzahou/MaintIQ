import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "@fontsource-variable/inter";
import "./style.css";
import { Shell } from "./components/layout/Shell";
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <Shell />
  </HashRouter>,
);
