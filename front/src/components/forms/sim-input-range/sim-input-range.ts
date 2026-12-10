import type { SimPopoverOptions } from "components";

import { UdonComponent } from "components";
import css_input_range from "./sim-input-range.css" with { type: "css" };
import css_fonts from "../../../fonts.css" with { type: "css" };

declare module "components" {
  interface ComponentTagNameMap {
    "sim-input-range": SimInputRange;
  }
}

type Updaters = {
  value_display: (param: number) => number;
  range_value: (param: number) => `--value:${number}`;
};

class SimInputRange extends UdonComponent<Updaters> {
  static css = [css_input_range, css_fonts];
  static useShadowDOM = false;

  declare name: string;
  declare label: string;
  declare description?: string;
  declare value?: number;
  declare required: boolean;

  render() {
    const popover_options: SimPopoverOptions = {
      name: this.name,
      text: this.description ?? "",
    };

    const popover = this.description
      ? this.html /*html*/ `
          <button
            type="button"
            class="text-light--small"
            popovertarget:=${this.name + "pop"}>&#65110;</button>
          <sim-popover options::=${popover_options}></sim-popover>
          `
      : null;

    return this.html /* html */ `
      <label class="title-regular--small" for:=${this.name}>${this.label}</label>

      ${popover}

      <input
          type="range"
          min="0"
          max="100"
          step="1"
          name:=${this.name}
          id:=${this.name}
          value:=${this.value ?? 0}
          style:=${this.range_value}
          :required:=${Boolean(this.required)}
      />

      <output class="text-light--small" for:=${this.name}>${this.value_display}&#65130;</output>`;
  }

  value_display: Updaters["value_display"] = (value = this.value ?? 0) => value;
  range_value: Updaters["range_value"] = (value = this.value ?? 0) => `--value:${value}`;

  async onMounted() {
    this.addEventListener("input", this);
  }

  onInput(event: InputEvent) {
    const new_value = (event.target as HTMLInputElement).valueAsNumber;

    this.update.value_display(new_value);
    this.update.range_value(new_value);
  }

  onBeforeUnmount() {
    this.removeEventListener("input", this);
  }
}

window.customElements.define("sim-input-range", SimInputRange);

export { SimInputRange };
