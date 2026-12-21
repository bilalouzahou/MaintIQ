import { useEffect } from "react";
import { defaults } from "../../app/config";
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
  useEffect(() => {
    document.title = active ? defaults.name + " · " + active.title : defaults.name;
  }, [active]);
  return (
    <div className={s.dark ? "shell dark" : "shell"}>
      <header>
        <div className="mark">
          <img src="/brand/icon.svg" width="38" height="38" alt="" />
        </div>
        <strong>
          {s.name === defaults.name ? (
            <svg
              role="img"
              aria-label="MaintIQ"
              viewBox="778 198 1244 274"
              width="96"
              height="22"
              fill="currentColor"
            >
              <use href="/brand/maintiq.svg#wordmark" />
            </svg>
          ) : (
            s.name
          )}
        </strong>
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
