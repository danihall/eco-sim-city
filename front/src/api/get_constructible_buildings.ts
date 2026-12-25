import { KindName } from "assets";

import { getCityID } from "utils";
import { versions } from "./_cache-control.js";

async function getConstructibleBuildings(): Promise<ConstructibleArtifacts[]> {
  const method = "GET";
  const headers = { "Content-Type": "application/json" };
  const url = `/city/${getCityID()}/constructible-buildings?v=${versions.constructible_buildings}`;

  const response = await fetch(url, { method, headers });

  if (!response.ok) {
    const reason = await response.text();
    throw new Error(`${response.status}\n${reason}`);
  }

  return response.json();
}

export { getConstructibleBuildings };
