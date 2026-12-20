import { create } from "zustand";
import { z } from "zod";
import { Dataset, ApplicationSettings } from "../models";
import { seed } from "../data/demo";
import { defaults } from "../app/config";
const key = "industrialops";
const schema = z.object({
  version: z.literal(2),
  data: Dataset,
  settings: ApplicationSettings,
});
type State = z.infer<typeof schema> & { notice: string };
function initialize(): State {
  let notice = "";
  try {
    const raw = localStorage.getItem(key);
    if (raw) return { ...schema.parse(JSON.parse(raw)), notice };
  } catch {
    notice =
      "Saved state unavailable or invalid. Restored demonstration defaults.";
  }
  return { version: 2, data: seed(), settings: defaults, notice };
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
