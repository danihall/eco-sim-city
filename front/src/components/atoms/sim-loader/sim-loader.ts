import { UdonComponent } from "components";
import { getCityID } from "utils";
import css_global from "../../../styles.css" with { type: "css" };
import css_fonts from "../../../fonts.css" with { type: "css" };
import css_loader from "./sim-loader.css" with { type: "css" };

declare module "components" {
  interface ComponentTagNameMap {
    "sim-loader": SimLoader;
  }
}

type SimLoaderupdaters = {
  done: (param: boolean) => boolean;
  value: (param: number) => number;
  display_value: (param: number) => number;
};

class SimLoader extends UdonComponent<SimLoaderupdaters> {
  static css = [css_global, css_fonts, css_loader];

  render() {
    return this.html /* html */ `
        <div class:is-done:=${this.done}>
            <label for="progress" class="title-light--small">
                Chargement...&nbsp;&nbsp;${this.display_value}%
            </label>
            <progress id="progress" max="100" value:=${this.value}></progress>
        </div>`;
  }

  done = (_all_loaded = false) => _all_loaded;
  value = (_value = 0) => _value;
  display_value = (_value = 0) => _value;

  async onMounted() {
    const city_id = getCityID();

    if (!city_id) {
      return;
    }

    const sim_components = [...this.ownerDocument.body.querySelectorAll("*")].filter(
      (element) => element.localName.startsWith("sim-") && element !== this,
    );
    const total_to_load = sim_components.length;
    let ready_count = 0;

    await Promise.allSettled(
      sim_components.map(async (component) => {
        await window.customElements.whenDefined(component.localName);

        if (component instanceof UdonComponent) {
          await component.isReady;
        }

        ready_count++;
        const progress_value = Math.round((ready_count / total_to_load) * 100);

        this.update.value(progress_value);
        this.update.display_value(progress_value);
      }),
    );

    this.shadowRoot!.querySelector("progress")!.addEventListener("animationend", this);
    this.update.done(true);
  }

  onAnimationend() {
    this.ownerDocument.body.classList.add("has-game-ready");
    this.remove();
  }

  onBeforeUnmount(): void {
    this.shadowRoot!.querySelector("progress")!.removeEventListener("animationend", this);
  }
}

window.customElements.define("sim-loader", SimLoader);

export { SimLoader };
