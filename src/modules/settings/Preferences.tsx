import { useRef, useState } from "react";
import { ApplicationSettings } from "../../models";
import { configure, reset, useStore } from "../../store";
import { Button } from "../../components/ui/button";
import { defaults } from "../../app/config";
export function Preferences() {
  const { settings: s, notice } = useStore();
  const confirmation = useRef<HTMLDialogElement>(null);
  const [message, set] = useState("");
  return (
    <>
      <h1>Settings</h1>
      <p>Illustrative assumptions for simulated data. Currency is EUR.</p>
      <details className="mt-4 max-w-3xl">
        <summary>Engineering methodology</summary>
        <p>
          Observed availability divides operating hours by operating hours plus
          all recorded downtime. MTBF uses pooled hours per failure. MTTR uses
          active repair hours per completed repair.
        </p>
        <p>
          Estimated kWh equals rated kW × load fraction × operating hours.
          Multiply by the tariff or emission factor for cost or kg CO₂e.
        </p>
        <p>
          Risk equals likelihood × severity. FMEA priority equals severity ×
          occurrence × detection. High and critical risks and critical FMEA
          records generate alerts. These scores do not certify safe operation.
        </p>
      </details>
      <form
        key={JSON.stringify(s)}
        className="grid gap-5 max-w-3xl mt-6"
        onChange={() => set("")}
        onSubmit={(e) => {
          e.preventDefault();
          const values = new FormData(e.currentTarget);
          const thresholds = (name: string) => values.getAll(name).map(Number);
          const result = ApplicationSettings.safeParse({
            name: values.get("name"),
            dark: values.get("theme") === "dark",
            tariff: Number(values.get("tariff")),
            factor: Number(values.get("factor")),
            source: values.get("source"),
            year: Number(values.get("year")),
            region: values.get("region"),
            basis: values.get("basis"),
            risk: thresholds("risk"),
            fmea: thresholds("fmea"),
          });
          if (!result.success) {
            set(
              result.error.issues
                .map((i) => i.path.join(".") + " — " + i.message)
                .join(", "),
            );
            return;
          }
          configure(result.data);
          set("Settings saved.");
        }}
      >
        <article>
          <h2>Workspace</h2>
          <label>
            Application name
            <input required maxLength={32} name="name" defaultValue={s.name} />
          </label>
          <label>
            Theme
            <select name="theme" defaultValue={s.dark ? "dark" : "light"}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
        </article>
        <article>
          <h2>Electricity assumptions</h2>
          <p>
            Synthetic defaults of {defaults.tariff} EUR/kWh and{" "}
            {defaults.factor} kg CO₂e/kWh
          </p>
          <label>
            Tariff (EUR/kWh)
            <input
              type="number"
              required
              min={0}
              max={1000}
              step="any"
              name="tariff"
              defaultValue={s.tariff}
            />
          </label>
          <label>
            Emission factor (kg CO₂e/kWh)
            <input
              type="number"
              required
              min={0}
              max={1000}
              step="any"
              name="factor"
              defaultValue={s.factor}
            />
          </label>
          <label>
            Emission factor source
            <input required name="source" defaultValue={s.source} />
          </label>
          <label>
            Reference year
            <input
              required
              type="number"
              name="year"
              min={1900}
              max={2025}
              defaultValue={s.year}
            />
          </label>
          <label>
            Geographic applicability
            <input required name="region" defaultValue={s.region} />
          </label>
          <label>
            Factor assumptions
            <input required name="basis" defaultValue={s.basis} />
          </label>
        </article>
        {(["risk", "fmea"] as const).map((key) => (
          <article key={key}>
            <h2>
              {key === "risk" ? "Risk classification" : "FMEA priority (RPN)"}
            </h2>
            <p>
              Enter increasing lower bounds. Low starts at 1. Scores alone do
              not establish acceptability.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {s[key].map((v, i) => (
                <label key={i}>
                  {["Moderate", "High", "Critical"][i]}
                  <input
                    name={key}
                    required
                    type="number"
                    min={2}
                    max={key === "risk" ? 25 : 1000}
                    defaultValue={v}
                  />
                </label>
              ))}
            </div>
          </article>
        ))}
        <div className="flex gap-3 flex-wrap items-center">
          <Button>Save settings</Button>
          <Button
            variant="outline"
            type="button"
            onClick={() => confirmation.current?.showModal()}
          >
            Reset demonstration data
          </Button>
          <span role="status">{!notice && message}</span>
        </div>
      </form>
      <dialog ref={confirmation} aria-labelledby="reset-question">
        <p id="reset-question">
          Replace all engineering records with the original synthetic dataset?
          Settings will be preserved.
        </p>
        <form method="dialog" className="mt-4 flex justify-end gap-3">
          <Button
            variant="outline"
            type="button"
            onClick={() => confirmation.current?.close()}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            value="reset"
            onClick={() => {
              reset();
              set("Demonstration data restored.");
            }}
          >
            Reset demonstration data
          </Button>
        </form>
      </dialog>
    </>
  );
}
