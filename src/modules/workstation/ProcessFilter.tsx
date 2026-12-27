import { Filter } from "./Shared";
import type { Asset } from "../../models";
export function ProcessFilter({
  assets,
  id,
  select,
  span,
  range,
}: {
  assets: Asset[];
  id: string;
  select: (v: string) => void;
  span: string;
  range: (v: string) => void;
}) {
  return (
    <>
      <Filter
        label="equipment"
        items={assets.map((a) => ({ id: a.id, name: a.id + " · " + a.name }))}
        selected={id}
        set={select}
      />
      <Filter
        label="Observation period"
        all={false}
        items={["12", "6", "3"].map((id) => ({
          id,
          name: "Last " + id + " months",
        }))}
        selected={span}
        set={range}
      />
    </>
  );
}
