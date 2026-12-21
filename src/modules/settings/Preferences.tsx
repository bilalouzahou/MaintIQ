import { useRef, useState } from "react";
import { ApplicationSettings } from "../../models";
import { configure, reset, useStore, backup, restore } from "../../store";
import { download } from "../../reports/export";
import { Button } from "../../components/ui/button";
import { defaults } from "../../app/config";
export function Preferences() {
  const { settings: s, notice } = useStore();
  const confirmation = useRef<HTMLDialogElement>(null);
  const [message, set] = useState("");
  const [backupMessage, setBackupMessage] = useState("");
  return (
    <>
      <h1>Settings</h1>
      <p>Illustrative assumptions for simulated data. Currency is EUR.</p>
      <article className="mt-4 max-w-3xl p-4">
        <h2>Backup and restoration</h2>
        <p>
          Save all records and settings before replacing them. Store the
          unencrypted file privately.
        </p>
        <Button
          variant="outline"
          onClick={() =>
            download(
              "industrialops-" +
                new Date().toISOString().slice(0, 10) +
                ".json",
              backup(),
              "application/json",
            )
          }
        >
          Download JSON backup
        </Button>
        <label>
          Restore JSON backup
          <input
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const file = e.currentTarget.files?.[0];
              e.currentTarget.value = "";
              if (!file) return;
              try {
                const restored = restore(await file.text(), (question) =>
                  window.confirm(question),
                );
                set("");
                setBackupMessage(
                  restored
                    ? "Records and settings restored."
                    : "Restoration cancelled.",
                );
              } catch (error) {
                setBackupMessage(
                  error instanceof DOMException
                    ? "Cannot read or persist the backup. Check storage access and capacity."
                    : "Invalid version 4 backup. Check JSON, settings, values and linked records. No changes made.",
                );
              }
            }}
          />
        </label>
        <span role="status">{backupMessage}</span>
      </article>
      <details className="mt-4 max-w-3xl">
        <summary>Engineering methodology</summary>
        <article className="grid gap-3 p-4">
          <h2>Maintenance and reliability</h2>
          <p>
            Preventive work schedules checks before a fault. Corrective work
            restores function after a fault. Review recurring failures before
            adjusting service intervals. Completing a task alone cannot
            demonstrate effectiveness.
          </p>
          <p>
            MTBF estimates operating time between failures. With 2,400 operating
            hours and six failures, MTBF is 400 h. MTTR measures active time per
            completed corrective repair. Dividing 36 repair hours by six repairs
            gives 6 h. Zero events leave the corresponding mean unavailable.
          </p>
          <p>
            Observed availability includes all recorded stops. With 60 hours
            down, 100 × 2,400 / (2,400 + 60) gives 97.56%. Estimated inherent
            availability excludes delays and planned stops. Using MTBF and MTTR
            gives 100 × 400 / (400 + 6) or 98.52%. Compare similar service
            demands.
          </p>
          <p>
            Pareto analysis ranks causes by count or linked impact. Three of
            four failures give a 75% share. A frequent cause may have low
            consequences.
          </p>
          <h2>Safety and failure analysis</h2>
          <p>
            FMEA / AMDEC examines how equipment can fail and what follows.
            Severity × occurrence × detection gives RPN. On 1–10 scales, 8 × 6 ×
            5 gives 240. Higher detection scores mean faults are harder to
            detect. Review severe effects even with low RPN.
          </p>
          <p>
            The risk matrix screens exposure using likelihood × severity on 1–5
            scales. A score of 4 × 5 = 20 could become 1 × 5 = 5 after verified
            guarding. The scores cannot quantify accident probability or
            establish acceptability.
          </p>
          <p>
            Consider elimination, substitution, engineering controls,
            administrative measures and PPE in order. For example, assess
            whether access can be removed before relying on a guard. Record
            verification independently.
          </p>
          <p>
            Use the 5 Whys to trace possible causes such as inadequate
            lubrication or missed checks. Investigate competing explanations
            with evidence. For continuous improvement, plan a change, implement
            it, check equal-exposure results and revise the plan. A trend alone
            cannot prove causation.
          </p>
          <h2>Electricity and investment</h2>
          <p>
            Estimate consumption from electrical input × load × hours. At 75 kW
            and 80% load for 100 h, consumption is 6,000 kWh. At illustrative
            rates of 0.12 EUR/kWh and 0.4 kg CO₂e/kWh this costs 720 EUR and
            represents 2,400 kg CO₂e from electricity alone.
          </p>
          <p>
            At equal useful output, reducing annual demand from 6,000 to 5,000
            kWh saves 1,000 kWh or 16.67% of baseline. Simple payback divides
            investment by positive annual net savings. At 120 EUR per year, 240
            EUR takes two years to recover. This ignores discounting and
            degradation.
          </p>
        </article>
      </details>
      <form
        key={JSON.stringify(s)}
        className="grid gap-5 max-w-3xl mt-6"
        onChange={() => {
          set("");
          setBackupMessage("");
        }}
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
