import type { KindName } from "assets";
import { versions } from "./_cache-control.js";

import { getCityID } from "utils";

type UpdateKindsBudgetPayload = {
  kinds_budget: KindBudget[];
};

async function updateKindsBudget(form_data: FormData): Promise<void> {
  const method = "PATCH";
  const headers = { "Content-Type": "application/json" };
  const url = `/city/${getCityID()}/kinds-budget/update`;

  const entries = form_data.entries().reduce(_intoCoalescedEntries, {});

  const payload: UpdateKindsBudgetPayload = {
    kinds_budget: Object.values(entries),
  };
  const body = JSON.stringify(payload);

  const response = await fetch(url, { method, headers, body });

  if (!response.ok) {
    const reason = await response.text();
    throw new Error(`${response.status}\n${reason}`);
  }

  versions.kinds_budget++;
}

/**
 * Each entry in the array of `KindBudget` must contain
 * the `tax_rate` and `funding_rate`, as well as the `kind_name`.
 * `tax_rate` and `funding_rate` comes from 2 different *<sim-input-range>*,
 * or a *<input type=hidden>* for residential taxes.
 * Use name of input to distinguish `tax` from `funding`.
 */
function _intoCoalescedEntries(
  kinds: Record<string, KindBudget>,
  current_entry: [string, FormDataEntryValue],
) {
  const [name, value] = current_entry;

  const [kind_name, type] = name.split(":") as [KindName, string];
  const updated_kind = { ...kinds[kind_name], kind_name, [type]: Number(value) };

  return { ...kinds, [kind_name]: updated_kind };
}

export { updateKindsBudget };
