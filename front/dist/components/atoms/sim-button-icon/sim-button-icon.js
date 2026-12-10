import { UdonComponent } from "components";
import css from "./sim-button-icon.css" with { type: "css" };
class SimButtonIcon extends UdonComponent {
    static css = [css];
    render() {
        return this.html /* html */ `
      <button>
        <i>${this.icon}</i>
      </button>
      `;
    }
}
window.customElements.define("sim-button-icon", SimButtonIcon);
export { SimButtonIcon };
