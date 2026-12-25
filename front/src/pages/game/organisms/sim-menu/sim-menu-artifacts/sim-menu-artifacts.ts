import type { Sprites } from "../../../atoms/sim-canvas/workers/_index.js";

import { UdonComponent } from "components";
import css_global from "../../../../../styles.css" with { type: "css" };
import css_fonts from "../../../../../fonts.css" with { type: "css" };
import css_menu_artifacts from "./sim-menu-artifacts.css" with { type: "css" };

declare module "components" {
  interface ComponentTagNameMap {
    "sim-menu-artifacts": SimMenuArtifacts;
  }
}

type SimMenuArtifactsUpdaters = {
  appear: (param: boolean) => boolean;
};

class SimMenuArtifacts extends UdonComponent<SimMenuArtifactsUpdaters> {
  static css = [css_global, css_fonts, css_menu_artifacts];
  static useShadowDOM = false;

  declare options: ConstructibleArtifacts & { sprites: Sprites<"artifacts"> };

  render() {
    const { kind_label, artifacts } = this.options;

    return this.html /*html*/ `
      <h2 class="title-regular--medium has-underline">${kind_label}</h2>
      <ul class:make-appearance:=${this.appear}=>
      ${artifacts.map(
        ({ label, name, description }, index) => this.html /*html*/ `
        <li data-item:=${name} style:=${`--index: ${index}`}>
            <sim-menu-artifact-item
              options::=${{ label, name, description, image: this.options.sprites[name] }}>
            </sim-menu-artifact-item>
        </li>`,
      )}
      </ul>`;
  }

  appear = (toggle = false) => toggle;
}

window.customElements.define("sim-menu-artifacts", SimMenuArtifacts);

export { SimMenuArtifacts };
