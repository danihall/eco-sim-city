import { UdonComponent } from "components";

import css_fonts from "../../../../fonts.css" with { type: "css" };
import css_create_or_play from "./sim-create-or-play.css" with { type: "css" };
import { delay } from "utils";

declare module "components" {
  interface ComponentTagNameMap {
    "sim-create-or-play": SimCreateOrPlay;
  }
}

type SimCreateOrPlayReactive = {};

class SimCreateOrPlay extends UdonComponent<SimCreateOrPlayReactive> {
  static css = [css_fonts, css_create_or_play];

  render() {
    return this.html /* html */ `
        <button class="title-regular--small">Créer mon compte</button>
        <a href="/game" class="text-regular">J'ai déjà un compte</a>
      `;
  }

  async onMounted() {
    this.shadowRoot!.addEventListener("click", this);
  }

  async onClick(event: PointerEvent) {
    if (event.target instanceof HTMLButtonElement) {
      const dialog = await this.channel.request("sim-dialog#create-account");
      const form = await this.channel.request("sim-create-city-form");

      dialog.update.styles({ marginTop: "18vh", width: "560px" });

      await dialog.show();
      await delay(80);
      form.update.appear(true);
    }
  }

  onBeforeUnmount() {
    this.shadowRoot!.removeEventListener("click", this);
  }
}

window.customElements.define("sim-create-or-play", SimCreateOrPlay);

export { SimCreateOrPlay };
