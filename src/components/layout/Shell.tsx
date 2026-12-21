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
import { useState } from "react";
import {
  Sun,
  Moon,
  PanelLeft,
  AudioWaveform,
  CalendarDays,
} from "lucide-react";
import { useStore, configure } from "../../store";
import { workspaces } from "../../app/navigation";
import { Button } from "../ui/button";
import { Dashboard } from "../../modules/dashboard/Dashboard";
import { Preferences } from "../../modules/settings/Preferences";
import { asOf } from "../../app/config";
export function Shell() {
  const { settings: s, notice } = useStore();
  const [expanded, set] = useState(false);
  const { pathname } = useLocation();
  const active = workspaces.find((w) => w.path === pathname);
  return (
    <div
      className={
        "shell " + (s.dark ? "dark " : "") + (expanded ? "expanded" : "")
      }
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <title>{s.name + " · " + active?.title}</title>
      <header>
        <div className="mark">
          <AudioWaveform size={26} />
        </div>
        <strong>{s.name}</strong>
        <span className="crumb">{active?.title}</span>
        <span className="sim">
          <i /> Simulation
        </span>
        <time>
          <CalendarDays size={14} />
          {asOf}
        </time>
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
        <button
          title="Toggle navigation labels"
          aria-expanded={expanded}
          onClick={() => set(!expanded)}
        >
          <PanelLeft />
          <span>Workspaces</span>
        </button>
        {workspaces.map(({ title, icon: Icon, path }) => (
          <NavLink
            onClick={() => set(false)}
            key={path}
            to={path}
            title={title}
            aria-label={title}
          >
            <Icon />
            <span>{title}</span>
          </NavLink>
        ))}
      </nav>
      <main
        onClick={() => {
          if (expanded) set(false);
        }}
      >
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
