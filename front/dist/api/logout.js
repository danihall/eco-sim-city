async function logout() {
    const method = "GET";
    const headers = { "Content-Type": "application/json" };
    const url = `/logout`;
    const response = await fetch(url, { method, headers });
    if (!response.ok) {
        const reason = await response.text();
        throw new Error(reason);
    }
}
export { logout };
