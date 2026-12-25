import { UdonComponent } from "components";
import css_input_txt from "./sim-input-text.css" with { type: "css" };
import css_fonts from "../../../fonts.css" with { type: "css" };

declare module "components" {
  interface ComponentTagNameMap {
    "sim-input-text": SimInputText;
  }
}

class SimInputText extends UdonComponent {
  static css = [css_input_txt, css_fonts];
  static useShadowDOM = false;

  declare name: string;
  declare label: string;
  declare placeholder?: string;
  declare pattern?: RegExp;
  declare required?: boolean;

  render() {
    const effective_pattern = this.pattern ? new RegExp(this.pattern) : ".*";

    return this.html /* html */ `
      <label class="title-regular--small" for:=${this.name}>${this.label}</label>
      <input
        type="text"
        class="title-regular--small"
        placeholder:=${this.placeholder || ""}
        pattern:=${effective_pattern}
        id:=${this.name}
        name:=${this.name}
        :required:=${Boolean(this.required)}
      />`;
  }
}

window.customElements.define("sim-input-text", SimInputText);

export { SimInputText };
