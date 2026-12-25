import type { SimButtonSubmit, SimButtonSubmitOptions } from "components";

import { UdonComponent } from "components";
import * as api from "api";
import css_global from "../../../../styles.css" with { type: "css" };
import css_fonts from "../../../../fonts.css" with { type: "css" };
import css_form_create_city from "./sim-create-city-form.css" with { type: "css" };
import { THUMBS_UP } from "constants";
import { delay, setCityID } from "utils";

declare module "components" {
  interface ComponentTagNameMap {
    "sim-create-city-form": SimCreateCityForm;
  }
}

type SimCreateCityFormUpdaters = {
  appear: (param: boolean) => boolean;
  header_city_name: (param: string) => string;
  display_background: (param: boolean) => boolean;
  is_submitting: (param: boolean) => boolean;
  hide_error: (param: boolean) => boolean;
  error_text: (param: string) => string;
};

const SUBMIT = "Valider";
const CREATED = ` a été créée ${THUMBS_UP}`;
const PLAY = "Cliquez pour commencer à jouer!";
const SUBMIT_ERROR = "Oups! Un problème est survenu";

class SimCreateCityForm extends UdonComponent<SimCreateCityFormUpdaters> {
  static css = [css_global, css_fonts, css_form_create_city];

  render() {
    const button_options: SimButtonSubmitOptions = {
      disabled: true,
      action_wording: SUBMIT,
    };

    return this.html /* html */ `
      <form class:make-appearance:=${this.appear} :inert:=${this.is_submitting}>
        <header>
            <h2 class="title-regular--medium has-underline">Créer un compte pour la ville de:</h2>
            <h2
                class="title-regular--medium"
                class:display-background:=${this.display_background}>
                ${this.header_city_name}
            </h2>
        </header>

        <div>
            <sim-input-email
                name::=${"email"}
                required::=${true}
                style="--index: 0;">
            </sim-input-email>
            <sim-input-password
                required::=${true}
                style="--index: 1;">
            </sim-input-password>
            <sim-input-text
                name::=${"city_name"}
                label::=${"Ville"}
                required::=${true}
                style="--index: 2;">
            </sim-input-text>
            <sim-input-text
                name::=${"mayor_name"}
                label::=${"Maire"}
                required::=${true}
                style="--index: 3;">
            </sim-input-text>
        </div>

        <p class="text-light--small error" :hidden:=${this.hide_error}>${this.error_text}</p>

        <footer>
            <sim-button-submit options::=${button_options}></sim-button-submit>
        </footer>
      </form>
      `;
  }

  #form!: HTMLFormElement;
  #has_created_new_city = false;

  appear = (toggle = false) => toggle;
  header_city_name = (name = "") => {
    if (!name) {
      return "\u2B50";
    }

    this.update?.display_background?.(true);
    return name;
  };
  display_background = (display = false) => display;
  is_submitting = (submitting = false) => submitting;
  hide_error = (hide = true) => hide;
  error_text = (error = "") => error;

  async onMounted() {
    this.#form = this.shadowRoot!.querySelector("form")!;
    this.#form.addEventListener("submit", this);
    this.#form.addEventListener("input", this);
  }

  onInput(event: InputEvent) {
    const submit_button = this.shadowRoot!.querySelector<SimButtonSubmit>("sim-button-submit")!;
    const input_city_name = (event.target as HTMLElement).closest<HTMLInputElement>(
      '[name="city_name"]',
    );

    if (input_city_name) {
      this.update.header_city_name(input_city_name.value);
    }

    submit_button.update.state({ disabled: false, wording: SUBMIT });
    this.update.hide_error(true);
  }

  /**
   * If user has successfully submitted & created a city,
   * the second "submit" should redirect to the "/game" page.
   */
  async onSubmit(event: SubmitEvent) {
    event.preventDefault();

    if (this.#has_created_new_city) {
      return window.location.replace("/game");
    }

    const submit_button = this.shadowRoot!.querySelector<SimButtonSubmit>("sim-button-submit")!;
    const formdata = new FormData(event.currentTarget as HTMLFormElement);

    try {
      this.update.is_submitting(true);
      submit_button.update.state({ disabled: true, loading: true });

      const new_city = await api.createCity(formdata);
      setCityID(new_city.city_id);
      this.#has_created_new_city = true;
      await delay(600);
      submit_button.update.state({
        loading: false,
        wording: `${formdata.get("city_name")}${CREATED}`,
      });
      await delay(1600);
      submit_button.update.state({ disabled: false, wording: PLAY });
    } catch (reason) {
      console.error(reason);
      submit_button.update.state({ loading: false, disabled: false, wording: SUBMIT_ERROR });
      this.update.error_text((reason as Error).message);
      this.update.hide_error(false);
    } finally {
      this.update.is_submitting(false);
    }
  }

  onBeforeUnmount() {
    this.#form.removeEventListener("submit", this);
    this.#form.removeEventListener("input", this);
  }
}

window.customElements.define("sim-create-city-form", SimCreateCityForm);

export { SimCreateCityForm };
