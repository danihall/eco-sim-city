import type { SimButtonSubmit, SimButtonSubmitOptions } from "components";

import { UdonComponent } from "components";
import * as api from "api";
import css_global from "../../../../styles.css" with { type: "css" };
import css_fonts from "../../../../fonts.css" with { type: "css" };
import css_login_form from "./sim-login-form.css" with { type: "css" };
import { THUMBS_UP } from "constants";
import { delay } from "utils";

declare module "components" {
  interface ComponentTagNameMap {
    "sim-login-form": SimLoginForm;
  }
}

type SimLoginFormUpdaters = {
  appear: (param: boolean) => boolean;
  is_submitting: (param: boolean) => boolean;
  hide_error: (param: boolean) => boolean;
  error_text: (param: string) => string;
};

const CONNECT = "Se connecter";
const CONNECTED = `Connecté ${THUMBS_UP}`;
const PLAY = "Cliquez pour jouer!";
const SUBMIT_ERROR = "Oups! Un problème est survenu";

class SimLoginForm extends UdonComponent<SimLoginFormUpdaters> {
  static css = [css_global, css_fonts, css_login_form];

  render() {
    const button_options: SimButtonSubmitOptions = {
      disabled: true,
      action_wording: CONNECT,
    };

    return this.html /* html */ `
      <form class:make-appearance:=${this.appear} :inert:=${this.is_submitting}>
        <header>
            <h2 class="title-regular--medium has-underline">Veuillez vous connecter</h2>

            <p class="text-regular--small">Votre dernière connexion date d'il y a plus d'une semaine.</p>
            <p class="text-regular--small">Une petite vérification s'impose.</p>
        </header>

        <div>
            <sim-input-email name::=${"email"} required::=${true}></sim-input-email>
        </div>

        <div>
            <sim-input-password required::=${true}></sim-input-password>
        </div>

        <p class="text-light--small error" :hidden:=${this.hide_error}>${this.error_text}</p>

        <footer>
            <sim-button-submit options::=${button_options}></sim-button-submit>
        </footer>
      </form>
      `;
  }

  #form!: HTMLFormElement;
  #acquired_city_id!: LoginResponse;

  appear = (toggle = false) => toggle;
  is_submitting = (submitting = false) => submitting;
  hide_error = (hide = true) => hide;
  error_text = (error = "") => error;

  async onMounted() {
    this.#form = this.shadowRoot!.querySelector("form")!;
    this.#form.addEventListener("submit", this);
    this.#form.addEventListener("input", this);
  }

  onInput() {
    const submit_button = this.shadowRoot!.querySelector<SimButtonSubmit>("sim-button-submit")!;
    submit_button.update.state({ disabled: false, wording: CONNECT });
    this.update.hide_error(true);
  }

  async onSubmit(event: SubmitEvent) {
    event.preventDefault();

    if (this.#acquired_city_id) {
      return this.channel.publish("login-success", this.#acquired_city_id);
    }

    const submit_button = this.shadowRoot!.querySelector<SimButtonSubmit>("sim-button-submit")!;
    const formdata = new FormData(event.currentTarget as HTMLFormElement);

    try {
      this.update.is_submitting(true);
      submit_button.update.state({ disabled: true, loading: true });
      this.#acquired_city_id = await api.login(formdata);
      await delay(600);
      submit_button.update.state({ loading: false, wording: CONNECTED });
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

window.customElements.define("sim-login-form", SimLoginForm);

export { SimLoginForm };
