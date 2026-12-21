import { Studio } from "../../modules/studio/Studio";
import { Energy } from "../../modules/workstation/Energy";
import { Safety } from "../../modules/workstation/Safety";
import { Explorer } from "../../modules/workstation/Explorer";
import { Lab } from "../../modules/workstation/Lab";
import {
  NavLink,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { Simulation } from "./Simulation";
import { Sun, Moon } from "lucide-react";
import { useStore, configure } from "../../store";
import { workspaces } from "../../app/navigation";
import { Button } from "../ui/button";
import { Dashboard } from "../../modules/dashboard/Dashboard";
import { Preferences } from "../../modules/settings/Preferences";
export function Shell() {
  const { settings: s, notice } = useStore();
  const { pathname } = useLocation();
  const active = workspaces.find((w) => w.path === pathname);
  return (
    <div className={s.dark ? "shell dark" : "shell"}>
      <title>{s.name + " · " + active?.title}</title>
      <header>
        <div className="mark">
          <svg
            width="34"
            viewBox="0 0 36 36"
            aria-hidden="true"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M18 1 33 9.5v17L18 35 3 26.5v-17ZM18 6 7 12v12l11 6 11-6V12Z"
            />
            <path d="M11 14l5-3v15l-5-3zm9-3 5 3v9l-5 3z" />
          </svg>
        </div>
        <strong>{s.name}</strong>
        <span className="crumb">{active?.title}</span>
        <Simulation />
        <Button
          variant="ghost"
          aria-label="Switch theme"
          title="Switch theme"
          onClick={() => configure({ ...s, dark: !s.dark })}
        >
          {s.dark ? <Sun /> : <Moon />}
        </Button>
      </header>
      <nav aria-label="Workspaces">
        {workspaces.map(({ title, icon: Icon, path }) => (
          <NavLink key={path} to={path} title={title} aria-label={title}>
            <Icon />
            <span>{title}</span>
          </NavLink>
        ))}
      </nav>
      <main key={pathname}>
        {notice && <p role="alert">{notice}</p>}
        <Routes>
          <Route path="/studio" element={<Studio />} />
          <Route path="/energy" element={<Energy />} />
          <Route path="/safety" element={<Safety />} />
          <Route path="/assets" element={<Explorer />} />
          <Route path="/reliability" element={<Lab />} />
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/settings"
            element={
              <div className="settings">
                <Preferences />
              </div>
            }
          />
          {workspaces
            .filter((w) => w.topics.length)
            .map(({ path, title, topics, icon: Icon }) => (
              <Route
                key={path}
                path={path}
                element={
                  <>
                    <h1>{title}</h1>
                    <article className="planned">
                      <h2>
                        <Icon />
                        Planned workspace · Not yet implemented
                      </h2>
                      <ul>
                        {topics.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </article>
                  </>
                }
              />
            ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <footer>Engineering Portfolio Prototype — Simulated Data</footer>
      </main>
    </div>
  );
}
