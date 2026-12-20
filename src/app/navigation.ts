import {
  PanelsTopLeft,
  Boxes,
  ChartNoAxesCombined,
  ShieldCheck,
  Zap,
  Workflow,
  Settings,
  type LucideIcon,
} from "lucide-react";
type Workspace = {
  path: string;
  title: string;
  icon: LucideIcon;
  topics: string[];
};
export const workspaces: Workspace[] = [
  { path: "/", title: "Operations Center", icon: PanelsTopLeft, topics: [] },
  {
    path: "/assets",
    title: "Asset Explorer",
    icon: Boxes,
    topics: [],
  },
  {
    path: "/reliability",
    title: "Reliability Lab",
    icon: ChartNoAxesCombined,
    topics: [],
  },
  {
    path: "/safety",
    title: "Safety & Risk",
    icon: ShieldCheck,
    topics: [
      "Hazard register",
      "5 × 5 risk matrix",
      "Hierarchy of controls",
      "Incident and near-miss investigation",
      "Safety inspections",
      "Corrective actions",
    ],
  },
  {
    path: "/energy",
    title: "Energy & Environment",
    icon: Zap,
    topics: [
      "Equipment consumption",
      "Electricity costs",
      "Estimated carbon emissions",
      "Efficiency scenarios",
      "Investment payback",
    ],
  },
  {
    path: "/studio",
    title: "Engineering Studio",
    icon: Workflow,
    topics: [
      "Integrated asset analysis",
      "Engineering recommendations",
      "Demonstration case studies",
      "Engineering reports",
    ],
  },
  { path: "/settings", title: "Settings", icon: Settings, topics: [] },
];
