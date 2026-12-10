import type { SimButtonSubmit, SimButtonSubmitOptions } from "components";

import { UdonComponent } from "components";
import css_global from "../../../../styles.css" with { type: "css" };
import css_fonts from "../../../../fonts.css" with { type: "css" };
import css_form from "./sim-ordinance-form.css" with { type: "css" };
import { delay } from "utils";
import * as api from "api";
import * as C from "constants";

type SimOrdinanceFormUpdaters = {
  appear: (param: boolean) => boolean;
  is_submitting: (param: boolean) => boolean;
};

const SUBMIT = "Enregistrer";
const OK = "Ok";
const PROMULGATED = `Arrêtés municipaux promulgués ${C.THUMBS_UP}`;
const SUBMIT_ERROR = "Oups! Un problème est survenu";

/**
 * form component to be used to manipulate city's ordinances.
 */
class SimOrdinanceForm extends UdonComponent<SimOrdinanceFormUpdaters> {
  static css = [css_global, css_fonts, css_form];

  declare ordinances: Ordinance[] | null;

  render() {
    if (!this.ordinances) {
      return;
    }

    const button_options: SimButtonSubmitOptions = {
      disabled: true,
      action_wording: OK,
    };

    return this.html /* html */ `
      <form class:make-appearance:=${this.appear} :inert:=${this.is_submitting}>
        <header>
            <h2 class="title-regular--medium has-underline">Arrêtés municipaux</h2>
            <span class="text-light--small has-underline">coût (&curren;)</span>
        </header>

          ${this.ordinances.map(
            ({ ordinance, is_enacted, total_cost }, index) => this.html /*html*/ `
              <div style:=${`--index: ${index}`}>
                  <sim-input-checkbox
                    name::=${ordinance.name}
                    is_checked::=${is_enacted}
                    label::=${ordinance.label}
                    description::=${ordinance.description}
                  >
                  </sim-input-checkbox>
                  <span class="text-light--small">${total_cost}</span>
              </div>
            `,
          )}

        <footer>
          <sim-button-submit options::=${button_options}></sim-button-submit>
        </footer>
      </form>
      `;
  }

  #form!: HTMLFormElement;
  #initial_formdata!: Set<string>;
  appear = (toggle = false) => toggle;
  is_submitting = (submitting = false) => submitting;

  async onMounted(): Promise<void> {
    this.#form = this.shadowRoot!.querySelector("form")!;
    this.#initial_formdata = new Set(new FormData(this.#form).keys());

    this.#form.addEventListener("change", this);
    this.#form.addEventListener("submit", this);
  }

  async onChange(event: Event) {
    const submit_button = this.shadowRoot!.querySelector<SimButtonSubmit>("sim-button-submit")!;
    const new_formdata = new Set(new FormData(event.currentTarget as HTMLFormElement).keys());
    const effective_changes = this.#initial_formdata.symmetricDifference(new_formdata);

    if (effective_changes.size) {
      submit_button.update.state({ disabled: false, wording: SUBMIT });
    } else {
      submit_button.update.state({ disabled: true, wording: OK });
    }
  }

  async onSubmit(event: SubmitEvent) {
    event.preventDefault();
    const submit_button = this.shadowRoot!.querySelector<SimButtonSubmit>("sim-button-submit")!;
    const formdata = new FormData(event.currentTarget as HTMLFormElement);

    try {
      this.update.is_submitting(true);
      submit_button.update.state({ disabled: true, loading: true });
      await api.setOrdinances(formdata);
      await delay(1600);
      this.#initial_formdata = new Set(formdata.keys());
      submit_button.update.state({ loading: false, wording: PROMULGATED });
    } catch (reason) {
      console.error(reason);
      submit_button.update.state({ loading: false, disabled: false, wording: SUBMIT_ERROR });
    } finally {
      this.update.is_submitting(false);
    }
  }

  onBeforeUnmount() {
    this.#form.removeEventListener("change", this);
    this.#form.removeEventListener("submit", this);
  }
}

declare module "components" {
  interface ComponentTagNameMap {
    "sim-ordinance-form": SimOrdinanceForm;
  }
}

window.customElements.define("sim-ordinance-form", SimOrdinanceForm);

export { SimOrdinanceForm };
