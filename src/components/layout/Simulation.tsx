import { useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { useStore } from "../../store";
import { asOf } from "../../app/config";
import { Equipment } from "../visual/Equipment";

export function Simulation() {
  const dialog = useRef<HTMLDialogElement>(null);
  const assets = useStore((state) => state.data.assets);
  const [id, select] = useState("");
  const asset = assets.find((a) => a.id === id) ?? assets[0];
  return (
    <>
      <button
        className="sim"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <i />
        Simulation <ChevronDown size={14} />
      </button>
      <dialog
        className="simulation"
        ref={dialog}
        aria-labelledby="simulation-heading"
      >
        <form method="dialog">
          <button aria-label="Close simulation">
            <X size={19} />
          </button>
        </form>
        <h2 id="simulation-heading">Simulation · {asOf}</h2>
        <p>Synthetic records · No live connection</p>
        {asset ? (
          <>
            <select
              aria-label="Simulated equipment"
              value={asset.id}
              onChange={(e) => select(e.target.value)}
            >
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id} · {a.name}
                </option>
              ))}
            </select>
            <figure className="technical-stage">
              <Equipment key={asset.id} asset={asset} />
              <figcaption>
                <span className="asset-id">{asset.id}</span>
                <span>{asset.status}</span>
              </figcaption>
            </figure>
            <div className="spec-line">
              <span>Condition · {asset.condition}</span>
              <span>
                Rated {asset.ratedKW} <span className="unit">kW</span>
              </span>
            </div>
            <small>
              Generic illustration. Motion indicates operating status only.
            </small>
          </>
        ) : (
          <p>No equipment registered.</p>
        )}
      </dialog>
    </>
  );
}
