import { getCityID } from "utils";
import { versions } from "./_cache-control.js";
async function setOrdinances(form_data) {
    const method = "PUT";
    const headers = { "Content-Type": "application/json" };
    const url = `/city/${getCityID()}/ordinances/set`;
    const payload = {
        ordinance_names: form_data.keys().toArray(),
    };
    const body = JSON.stringify(payload);
    const response = await fetch(url, { method, headers, body });
    if (!response.ok) {
        const reason = await response.text();
        throw new Error(`${response.status}\n${reason}`);
    }
    versions.ordinances++;
}
export { setOrdinances };
