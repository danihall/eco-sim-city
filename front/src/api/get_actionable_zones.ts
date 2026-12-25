import { getCityID } from "utils";
import { versions } from "./_cache-control.js";

async function getActionableZones(): Promise<ActionableZone[]> {
  const method = "GET";
  const headers = { "Content-Type": "application/json" };
  const url = `/city/${getCityID()}/actionable-zones?v=${versions.actionable_zones}`;

  const response = await fetch(url, { method, headers });

  if (!response.ok) {
    const reason = await response.text();
    throw new Error(`${response.status}\n${reason}`);
  }

  return response.json();
}

export { getActionableZones };
