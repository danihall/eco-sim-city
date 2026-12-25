import { UdonComponent } from "components";
import * as _ from "utils";
class SimGameLoops extends UdonComponent {
    async onMounted() {
        const city_id = _.getCityID();
        if (!city_id) {
            return;
        }
        const sse = new EventSource(`/city/${city_id}/sse`, { withCredentials: true });
        sse.addEventListener("message", this);
    }
    onMessage(event) {
        const { game_loop_name, body } = JSON.parse(event.data);
        console.log(game_loop_name);
        switch (game_loop_name) {
            case "artifacts_placing_loop": {
                const updated_tiles = body.reduce(this.#fromArtifactsIntoTiles, []);
                this.channel.publish("update-city-state", updated_tiles);
                break;
            }
            case "artifacts_completion_loop": {
                this.channel.publish("update-tiles-status", body);
                break;
            }
            case "artifacts_abandonment_loop": {
                this.channel.publish("update-city-state", body);
            }
        }
    }
    #fromArtifactsIntoTiles(all_tiles, current_item) {
        const { artifact, anchors, coordinates, super_kind } = current_item;
        const new_tiles = coordinates.map((position) => ({
            artifact,
            position,
            anchor: anchors[0],
            super_kind,
        }));
        return [...all_tiles, ...new_tiles];
    }
}
window.customElements.define("sim-game-loops", SimGameLoops);
export { SimGameLoops };
