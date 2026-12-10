import { UdonComponent } from "components";
import css_input_email from "./sim-input-email.css" with { type: "css" };
import css_fonts from "../../../fonts.css" with { type: "css" };

declare module "components" {
  interface ComponentTagNameMap {
    "sim-input-email": SimInputEmail;
  }
}

class SimInputEmail extends UdonComponent {
  static css = [css_input_email, css_fonts];
  static useShadowDOM = false;

  declare name: string;
  declare required: boolean;

  render() {
    console.log(this.required);
    return this.html /* html */ `
      <label class="title-regular--small" for:=${this.name}>email</label>
      <input
        type="email"
        class="title-regular--small"
        placeholder="mariecurie@mail.com"
        id:=${this.name}
        name:=${this.name}
        :required:=${Boolean(this.required)}
      />`;
  }
}

window.customElements.define("sim-input-email", SimInputEmail);

export { SimInputEmail };
