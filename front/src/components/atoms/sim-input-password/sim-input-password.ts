import type { SimPopoverOptions } from "components";

import { UdonComponent } from "components";
import css_input_pswd from "./sim-input-password.css" with { type: "css" };
import css_fonts from "../../../fonts.css" with { type: "css" };

declare module "components" {
  interface ComponentTagNameMap {
    "sim-input-password": SimInputPassword;
  }
}

class SimInputPassword extends UdonComponent {
  static css = [css_input_pswd, css_fonts];
  static useShadowDOM = false;

  declare required: boolean;

  render() {
    const popover_options: SimPopoverOptions = {
      target: "passwordpop",
      text: "Minimum 5 caractères. Maximum 72 caractères.",
    };

    return this.html /* html */ `
      <label class="title-regular--small" for="password">
          <span>password</span>
          <button type="button" tabindex="-1" class="text-light--small" popovertarget="passwordpop">&#65110;</button>
          <sim-popover options::=${popover_options}></sim-popover>
      </label>
      <input
        type="password"
        class="title-regular--small"
        minlength="5"
        maxlength="72"
        placeholder="&bull; &bull; &bull; &bull; &bull;"
        name="password"
        id="password"
        :required:=${Boolean(this.required)}
      />
      `;
  }
}

window.customElements.define("sim-input-password", SimInputPassword);

export { SimInputPassword };
