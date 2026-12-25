const CITY_ID = "foss-eco-sim-city-hex";
function setCityID(id) {
    try {
        window.localStorage.setItem(CITY_ID, id.toString());
    }
    catch (reason) {
        console.error(reason);
    }
    return id;
}
function getCityID() {
    const id = window.localStorage.getItem(CITY_ID);
    return id?.length ? Number(id) : null;
}
function removeCityID() {
    const id = getCityID();
    console.log(id);
    if (id) {
        window.localStorage.removeItem(CITY_ID);
    }
    else {
        throw Error("removeCityID: No city_id found in localStorage - this shouldn't happen");
    }
}
export { setCityID, getCityID, removeCityID };
