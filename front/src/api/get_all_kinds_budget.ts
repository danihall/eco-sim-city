import { getCityID } from "utils";
import { versions } from "./_cache-control.js";

async function GetAllKindsBudget(): Promise<KindBudget[]> {
  const method = "GET";
  const headers = { "Content-Type": "application/json" };
  const url = `/city/${getCityID()}/kinds-budget?v=${versions.kinds_budget}`;

  const response = await fetch(url, { method, headers });

  if (!response.ok) {
    const reason = await response.text();
    throw new Error(`${response.status}\n${reason}`);
  }

  return response.json();
}

export { GetAllKindsBudget };
