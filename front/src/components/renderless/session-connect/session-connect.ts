import type { ChannelEvents, SimDialog } from "components";

import { UdonComponent } from "components";
import { delay, getCityID, setCityID } from "utils";

declare module "components" {
  interface ChannelEvents {
    "login-success": LoginResponse;
    "require-login": never;
  }
}

class SimSessionConnect extends UdonComponent {
  async onMounted() {
    const city_id = getCityID();

    if (!city_id) {
      this.#showLoginForm();
    }

    this.channel.subscribe("require-login");
    this.channel.subscribe("login-success");
  }

  async #showLoginForm() {
    const dialog_generic = await this.channel.request("sim-dialog#generic");

    dialog_generic.update.styles({ marginTop: "18vh" });
    dialog_generic.update.static_content(null);
    dialog_generic.update.dynamic_content(this.html /*html*/ `<sim-login-form></sim-login-form>`);

    const login_form = await this.channel.request("sim-login-form");

    await dialog_generic.show();
    login_form.update.appear(true);
  }

  onRequireLogin() {
    this.#showLoginForm();
  }

  async onLoginSuccess(data: ChannelEvents["login-success"]) {
    setCityID(data.city_id);
    window.location.reload();
  }
}

window.customElements.define("sim-session-connect", SimSessionConnect);

export { SimSessionConnect };
