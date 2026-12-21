import { create } from "zustand";
import { z } from "zod";
import { Dataset, StoredDataset, ApplicationSettings, Asset } from "../models";
import { seed } from "../data/demo";
import { defaults } from "../app/config";
const key = "industrialops";
// Keep the original storage key and migrate only the former default label.
const storedSettings = ApplicationSettings.transform((settings) =>
  settings.name === "IndustrialOps"
    ? { ...settings, name: defaults.name }
    : settings,
);
const schema = z.object({
  version: z.literal(4),
  data: Dataset,
  settings: storedSettings,
});
type State = z.infer<typeof schema> & { notice: string };
function initialize(): State {
  let notice = "";
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved?.version === 2)
        return {
          version: 4,
          data: seed(),
          settings: storedSettings.parse(saved.settings),
          notice: "Phase 3 demonstration records loaded. Preferences retained.",
        };
      if (saved?.version === 3) {
        const {
          hazards,
          risks,
          controls,
          actions,
          incidents,
          inspections,
          fmea,
        } = seed();
        const assets = z.array(Asset).parse(saved.data.assets);
        for (const row of [...hazards, ...incidents]) {
          const asset = assets.find((a) => a.id === row.assetId);
          if (asset) {
            row.location = asset.location;
            if ("facilityId" in row) row.facilityId = asset.facilityId;
          }
        }
        return {
          ...schema.parse({
            ...saved,
            version: 4,
            data: {
              ...saved.data,
              hazards,
              risks,
              controls,
              actions,
              incidents,
              inspections,
              fmea,
            },
          }),
          notice: "Phase 3 loaded. Phase 2 edits and preferences retained.",
        };
      }
      const parsed = schema.safeParse(saved);
      if (parsed.success) return { ...parsed.data, notice };
      const legacy = schema.extend({ data: StoredDataset }).parse(saved);
      return {
        ...legacy,
        notice:
          "Saved records retained. Correct before saving or restoring a backup: " +
          parsed.error.issues[0].message,
      };
    }
  } catch {
    notice =
      "Saved state unavailable or invalid. Restored demonstration defaults.";
  }
  return { version: 4, data: seed(), settings: defaults, notice };
}
export const useStore = create<State>(initialize);
export function backup() {
  const { version, data, settings } = useStore.getState();
  return JSON.stringify({ version, data, settings }, null, 2);
}
export function restore(raw: string, confirm: (summary: string) => boolean) {
  const candidate = schema.parse(JSON.parse(raw));
  if (
    !confirm(
      "Replace all records and settings with " +
        candidate.data.assets.length +
        " assets and " +
        candidate.data.investigations.length +
        " investigations from this backup? Unsaved changes will be lost.",
    )
  )
    return false;
  localStorage.setItem(key, JSON.stringify(candidate));
  useStore.setState({ ...candidate, notice: "" });
  return true;
}
function save() {
  const { version, data, settings } = useStore.getState();
  try {
    localStorage.setItem(key, JSON.stringify({ version, data, settings }));
  } catch {
    useStore.setState({
      notice: "Storage unavailable. Changes last for this session only.",
    });
  }
}
save();
export function configure(settings: ApplicationSettings) {
  useStore.setState({
    settings: ApplicationSettings.parse(settings),
    notice: "",
  });
  save();
}
export function reset() {
  useStore.setState({ data: seed(), notice: "" });
  save();
}

export function commit(data: Dataset) {
  const result = Dataset.safeParse(data);
  if (!result.success)
    throw Error(
      result.error.issues
        .map((i) => i.path.join(".") + " · " + i.message)
        .join(" / "),
    );
  useStore.setState({ data: result.data, notice: "" });
  save();
}
