import {
  PanelsTopLeft,
  ChartNoAxesCombined,
  Zap,
  Workflow,
} from "lucide-react";
import type { Asset } from "../models";
export const workspaces = [
  { path: "/", title: "Monitoring", icon: PanelsTopLeft },
  { path: "/reliability", title: "Reliability", icon: ChartNoAxesCombined },
  { path: "/energy", title: "Energy", icon: Zap },
  { path: "/studio", title: "Simulator", icon: Workflow },
];
const equipment = new Set([
  "PMP-001",
  "PMP-002",
  "HEX-001",
  "CHL-001",
  "CMP-001",
  "HEX-002",
  "MTR-002",
  "FAN-001",
  "CMP-002",
]);
export function processAssets(assets: Asset[]) {
  return assets.filter((a) => equipment.has(a.id));
}
