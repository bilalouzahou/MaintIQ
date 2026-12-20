import { create } from "zustand";
import { z } from "zod";
import { Dataset, ApplicationSettings, Asset } from "../models";
import { seed } from "../data/demo";
import { defaults } from "../app/config";
const key = "industrialops";
const schema = z.object({
  version: z.literal(4),
  data: Dataset,
  settings: ApplicationSettings,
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
          settings: ApplicationSettings.parse(saved.settings),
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
      return { ...schema.parse(saved), notice };
    }
  } catch {
    notice =
      "Saved state unavailable or invalid. Restored demonstration defaults.";
  }
  return { version: 4, data: seed(), settings: defaults, notice };
}
export const useStore = create<State>(initialize);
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
