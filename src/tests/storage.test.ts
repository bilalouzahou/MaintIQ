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
