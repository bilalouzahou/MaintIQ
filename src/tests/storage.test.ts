import { expect, test, vi, afterEach } from "vitest";
import { defaults } from "../app/config";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});
test("invalid state recovers, preferences persist and reset preserves settings", async () => {
  let raw = "{broken";
  vi.stubGlobal("localStorage", {
    getItem: () => raw,
    setItem: (_: string, next: string) => {
      raw = next;
    },
  });
  const store = await import("../store");
  expect(store.useStore.getState().notice).toContain("Restored");
  store.configure({ ...defaults, dark: false });
  vi.resetModules();
  const restored = await import("../store");
  expect(restored.useStore.getState().settings.dark).toBe(false);
  expect(restored.useStore.getState().notice).toBe("");
  restored.reset();
  expect(restored.useStore.getState().settings.dark).toBe(false);
  expect(restored.useStore.getState().data.assets).toHaveLength(20);
});
test("storage restrictions preserve session functionality", async () => {
  vi.stubGlobal("localStorage", {
    getItem: () => null,
    setItem: () => {
      throw Error("quota");
    },
  });
  const store = await import("../store");
  expect(store.useStore.getState().notice).toContain("session");
});
test("backup validation, cancellation and failed writes leave the working copy intact", async () => {
  let raw = "";
  const write = vi.fn((_: string, v: string) => {
    raw = v;
  });
  vi.stubGlobal("localStorage", { getItem: () => raw, setItem: write });
  const { backup, restore, useStore } = await import("../store");
  const previous = useStore.getState(),
    original = raw;
  const saved = JSON.parse(backup());
  expect(saved).toEqual(JSON.parse(original));
  const accept = vi.fn(() => true);
  for (const bad of [
    "{",
    JSON.stringify({ ...saved, version: 5 }),
    JSON.stringify({ ...saved, settings: { ...saved.settings, factor: -1 } }),
    JSON.stringify({ ...saved, data: { ...saved.data, assets: [] } }),
  ])
    expect(() => restore(bad, accept)).toThrow();
  expect(accept).not.toHaveBeenCalled();
  saved.settings.name = "Recovered";
  saved.data.assets[0].condition = "Watch";
  const next = JSON.stringify(saved);
  expect(restore(next, () => false)).toBe(false);
  write.mockImplementationOnce(() => {
    throw Error("quota");
  });
  expect(() => restore(next, accept)).toThrow("quota");
  expect(useStore.getState()).toBe(previous);
  expect(raw).toBe(original);
  expect(restore(next, accept)).toBe(true);
  vi.resetModules();
  const reloaded = await import("../store");
  expect(JSON.parse(reloaded.backup())).toEqual(saved);
});

test("legacy default name upgrades on load and restore without changing records", async () => {
  const { seed } = await import("../data/demo");
  const saved = {
    version: 4,
    settings: { ...defaults, name: "IndustrialOps", tariff: 0.25 },
    data: seed(),
  };
  const raw = JSON.stringify(saved);
  const getItem = vi.fn(() => raw);
  const setItem = vi.fn();
  vi.stubGlobal("localStorage", { getItem, setItem });
  const store = await import("../store");
  const expected = {
    ...saved,
    settings: { ...saved.settings, name: "MaintIQ" },
  };
  expect(getItem).toHaveBeenCalledWith("industrialops");
  expect(JSON.parse(store.backup())).toEqual(expected);
  store.configure(defaults);
  expect(store.restore(raw, () => true)).toBe(true);
  expect(JSON.parse(store.backup())).toEqual(expected);
  expect(setItem).toHaveBeenLastCalledWith("industrialops", expect.any(String));
});
