import { UdonComponent } from "components";
import * as api from "api";
import { removeCityID } from "utils";
class SimLogout extends UdonComponent {
    async onMounted() {
        this.channel.subscribe("menu-state-change");
    }
    /**
     * Only activates if user has activated the "logout" action from the menu.
     */
    async onMenuStateChange({ selected_action, selected_item }) {
        if (selected_action === "user" && selected_item === "logout") {
            console.log("sisi");
            try {
                await api.logout();
                removeCityID();
                window.location.replace("/");
            }
            catch (reason) {
                console.error(reason);
            }
        }
    }
}
window.customElements.define("sim-logout", SimLogout);
export { SimLogout };
