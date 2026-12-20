import { months } from "../app/config";
import { defaultLimits, Dataset, type Asset } from "../models";

const inventory: [string, string, Asset["category"], number][] = [
  ["PMP-001", "Primary cooling pump", "Pump", 75],
  ["PMP-002", "Return water pump", "Pump", 45],
  ["FAN-001", "Supply air fan", "Ventilation", 22],
  ["CHL-001", "Water chiller", "Cooling", 180],
  ["HEX-001", "Plate exchanger skid", "Heat exchanger", 4],
  ["LAT-001", "Workshop lathe", "Rotating machinery", 15],
  ["MTR-001", "Spindle drive", "Motor", 11],
  ["GRD-001", "Bench grinder", "Rotating machinery", 2],
  ["FAN-002", "Extraction fan", "Ventilation", 7.5],
  ["MIL-001", "Milling machine", "Rotating machinery", 18],
  ["CMP-001", "Rotary screw compressor", "Compressor", 110],
  ["CMP-002", "Trim compressor", "Compressor", 55],
  ["MTR-002", "Dryer fan motor", "Motor", 5.5],
  ["PMP-003", "Condensate pump", "Pump", 3],
  ["HEX-002", "Aftercooler skid", "Heat exchanger", 6],
  ["MTR-003", "Test rig motor", "Motor", 37],
  ["CHL-002", "Process chiller", "Cooling", 95],
  ["FAN-003", "Exhaust fan", "Ventilation", 15],
  ["PMP-004", "Process water pump", "Pump", 30],
  ["CMP-003", "Instrument air compressor", "Compressor", 22],
];
const profiles: Record<string, [string, string, string]> = {
  Pump: [
    "Seal leakage",
    "Pressurized fluid release",
    "Inspect seal and isolation valves",
  ],
  Compressor: ["Inlet restriction", "Stored air pressure", "Test relief valve"],
  "Rotating machinery": [
    "Spindle wear",
    "Exposed rotating parts",
    "Verify guard interlock",
  ],
  Motor: [
    "Insulation breakdown",
    "Electrical contact",
    "Check enclosure bonding",
  ],
  Cooling: ["Refrigerant loss", "Refrigerant exposure", "Check leak detector"],
  Ventilation: ["Belt slip", "Belt entanglement", "Inspect belt guard"],
  "Heat exchanger": [
    "Tube fouling",
    "Hot surface contact",
    "Check thermal insulation",
  ],
};
export function seed(): Dataset {
  const data: Dataset = {
    facilities: [
      "Cooling and Ventilation Facility",
      "Mechanical Workshop",
      "Utilities and Compressed Air Facility",
      "Technical Equipment Facility",
    ].map((name, i) => ({ id: "F" + i, name })),
    assets: [],
    orders: [],
    failures: [],
    energy: [],
    tasks: [],
    hazards: [],
    risks: [],
    actions: [],
    controls: [],
    incidents: [],
    inspections: [],
    measurements: [],
    scenarios: [],
    fmea: [],
  };
  inventory.forEach(([assetId, name, category, ratedKW], i) => {
    const [mode, description, control] = profiles[category];
    const critical = [0, 5].includes(i),
      watch = [3, 10, 12, 16].includes(i);
    data.assets.push({
      id: assetId,
      name,
      category,
      manufacturer: "Demo Works",
      model: "Series " + (100 + i),
      installed: "2019-03-01",
      location: "Bay " + (i + 1),
      criticality: critical ? "Critical" : watch ? "High" : "Medium",
      values: {
        Pump: [ratedKW * 4, 55, 1480],
        Motor: [400, Math.round(ratedKW * 1.8), 1470],
        Compressor: [8, ratedKW * 0.15],
        Cooling: [ratedKW * 3],
        Ventilation: [ratedKW * 1500],
        "Heat exchanger": [42],
        "Rotating machinery": [1800],
      }[category],
      limits: defaultLimits(ratedKW),
      ratedKW,
      facilityId: "F" + Math.floor(i / 5),
      status:
        i === 5
          ? "Offline"
          : [0, 12].includes(i)
            ? "Maintenance"
            : "Operational",
      condition: critical ? "Critical" : watch ? "Watch" : "Normal",
    });
    const hazardId = "HZ-" + i;
    data.hazards.push({ id: hazardId, assetId, description });
    data.risks.push({
      id: "RA-" + i,
      assetId,
      hazardId,
      likelihood: critical ? 4 : watch ? 3 : 1 + (i % 3),
      severity: critical ? 5 : watch ? 4 : 2 + (i % 2),
    });
    data.controls.push({ id: "CM-" + i, assetId, hazardId, control });
    const due =
      i % 6 === 0
        ? "2025-12-" + (15 + (i % 15))
        : "2026-01-" + String(i + 1).padStart(2, "0");
    data.tasks.push({
      id: "PM-" + i,
      assetId,
      due,
      task: control,
      type: "Preventive",
      technician: "Team A",
      priority: critical ? "High" : "Medium",
      durationH: 2,
      intervalDays: 90,
      completed: false,
    });
    data.actions.push({
      id: "CA-" + i,
      assetId,
      hazardId,
      action: control,
      due,
      completed: !critical && i % 3 !== 0,
    });
    if (i % 2 === 0)
      data.incidents.push({
        id: "IN-" + i,
        assetId,
        hazardId,
        date: months[(i * 5 + 11) % 12] + "-12",
        nearMiss: i % 4 === 2,
        open: i % 6 === 0,
      });
    if (i < 15)
      data.inspections.push({
        id: "SI-" + i,
        assetId,
        date: months[i % 12] + "-08",
        passed: !critical,
      });
    if (critical || watch)
      data.fmea.push({
        id: "FM-" + i,
        assetId,
        mode,
        severity: critical ? 9 : 6,
        occurrence: critical ? 7 : 4,
        detection: 5,
      });
    if ([0, 10, 16].includes(i))
      data.scenarios.push({
        id: "ES-" + i,
        assetId,
        improvedLoad: 0.62,
        investmentEUR: i === 10 ? 12000 : 8500,
      });
    months.forEach((month, m) => {
      const hours =
        (i >= 5 && i < 10 ? 110 : 420) +
        ((i * 19 + m * 31) % 80) +
        Math.round(55 * Math.sin(((m - 3) * Math.PI) / 6));
      data.energy.push({
        id: assetId + month,
        assetId,
        month,
        hours: i === 0 ? 450 : hours,
        factor: i === 10 ? 0.87 : 0.68 + (i % 5) * 0.04,
        origin: "Estimated",
      });
      data.measurements.push({
        id: "M" + assetId + month,
        assetId,
        timestamp: month + "-05T10:00:00Z",
        origin: "Simulated",
        powerKW: ratedKW * (i === 10 ? 0.87 : 0.68 + (i % 5) * 0.04),
        pressureBar:
          category === "Compressor"
            ? 7.5
            : category === "Pump"
              ? 4.8
              : undefined,
        temperatureC: 42 + i + (m % 4),
        vibrationMmS:
          i === 0
            ? [6, 7, 8, 9, 8, 10, 3, 2, 3, 2, 3, 2][m]
            : 1 + (i % 5) * 0.6,
      });
    });
  });
  for (let n = 0; n < 40; n++) {
    const corrective = n < 30;
    const assetId = inventory[n < 20 ? n : n < 23 ? 0 : (n * 7) % 20][0];
    const date =
      n === 0
        ? "2025-01-10"
        : n === 20
          ? "2025-03-12"
          : n === 21
            ? "2025-06-30"
            : n === 22
              ? "2025-10-10"
              : months[(n * 7 + Math.floor(n / 4)) % 12] +
                "-" +
                (10 + (n % 17));
    const id = "WO-" + n,
      repairH =
        n === 22 ? 2 : assetId === "PMP-001" ? 6 : corrective ? 2 + (n % 8) : 0;
    data.orders.push({
      id,
      assetId,
      date,
      type: corrective ? "Corrective" : "Preventive",
      repairH,
      planned: date,
      start: date,
      completion: date,
      technician: "Team B",
      priority: "Medium",
      status: "Completed",
      problem: corrective ? "Equipment fault" : "Routine service",
      notes:
        n === 21 ? "Realigned coupling and replaced seal" : "Service completed",
      costEUR: 150 + repairH * 85,
      downtimeH: assetId === "PMP-001" ? repairH + 2 : repairH + 1 + (n % 6),
    });
    if (corrective)
      data.failures.push({
        id: "FL-" + n,
        assetId,
        date,
        orderId: id,
        cause:
          assetId === "PMP-001"
            ? n === 22
              ? "Seal wear"
              : "Coupling misalignment and seal leakage"
            : profiles[inventory.find((a) => a[0] === assetId)![2]][0],
      });
  }
  return Dataset.parse(data);
}
