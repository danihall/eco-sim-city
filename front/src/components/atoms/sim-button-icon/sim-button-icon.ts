import { UdonComponent } from "components";

import css from "./sim-button-icon.css" with { type: "css" };

declare module "components" {
  interface ComponentTagNameMap {
    "sim-button-icon": SimButtonIcon;
  }
}

class SimButtonIcon extends UdonComponent {
  static css = [css];

  declare icon: string;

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
