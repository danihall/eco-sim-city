import { UdonComponent } from "components";
import css_global from "../../../styles.css" with { type: "css" };
import css_parts_navigator from "./sim-parts-navigator.css" with { type: "css" };
import { dashify } from "utils";

declare module "components" {
  interface ComponentTagNameMap {
    "sim-parts-navigator": SimPartsNavigator;
  }
}

declare module "components" {
  interface ChannelEvents {
    "part-navigator-change": string;
  }
}

type Part = {
  value: string;
  description: string;
  selected: boolean;
};

type SimPartsNavigatorOptions = {
  parts: Part[];
  styles?: Partial<CSSStyleProperties>;
};

type SimPartsNavigatorUpdaters = {
  appear: (param: boolean) => boolean;
};

class SimPartsNavigator extends UdonComponent<SimPartsNavigatorUpdaters> {
  static css = [css_global, css_parts_navigator];

  declare options: SimPartsNavigatorOptions;

  render() {
    if (!this.options?.parts) {
      return;
    }

    const parts_per_row = Math.min(Math.floor(Math.sqrt(this.options.parts.length)), 4);

    if (this.options.styles) {
      this.style.cssText = Object.entries(this.options.styles)
        .map(([key, value]) => `${dashify(key)}:${value}`)
        .join(";");
    }

    return this.html /* html */ `
      <ul class:make-appearance:=${this.appear} style:=${`--parts-per-row: ${parts_per_row}`}>
        ${this.options.parts.map(
          (part, index) => this.html /*html*/ `
            <li>
                <input type="radio" name="parts" id:=${index} value:=${part.value} :checked:=${part.selected} />
                <label for:=${index}>
                    <span popovertarget:=${part.value + "pop"}>${part.value}</span>
                </label>
                <sim-popover
                    options::=${{
                      name: part.value,
                      text: part.description,
                      mode: "hover",
                      positionArea: "left center",
                    }}
                ></sim-popover>
            </li>`,
        )}
      </ul>
      `;
  }

  appear = (toggle = false) => toggle;

  async onMounted() {
    this.shadowRoot!.firstElementChild!.addEventListener("change", this);
  }

  onChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.channel.publish("part-navigator-change", input.value);
  }

  onBeforeUnmount() {
    this.shadowRoot!.firstElementChild!.removeEventListener("change", this);
  }
}

window.customElements.define("sim-parts-navigator", SimPartsNavigator);

export type { SimPartsNavigatorOptions };
export { SimPartsNavigator };
