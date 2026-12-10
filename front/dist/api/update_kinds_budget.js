import { versions } from "./_cache-control.js";
import { getCityID } from "utils";
async function updateKindsBudget(form_data) {
    const method = "PATCH";
    const headers = { "Content-Type": "application/json" };
    const url = `/city/${getCityID()}/kinds-budget/update`;
    const entries = form_data.entries().reduce(_intoCoalescedEntries, {});
    const payload = {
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
function _intoCoalescedEntries(kinds, current_entry) {
    const [name, value] = current_entry;
    const [kind_name, type] = name.split(":");
    const updated_kind = { ...kinds[kind_name], kind_name, [type]: Number(value) };
    return { ...kinds, [kind_name]: updated_kind };
}
export { updateKindsBudget };
