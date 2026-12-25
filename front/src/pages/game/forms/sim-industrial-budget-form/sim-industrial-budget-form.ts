import type { SimButtonSubmit, SimButtonSubmitOptions } from "components";
import type { KindName } from "assets";

import { UdonComponent } from "components";
import css_global from "../../../../styles.css" with { type: "css" };
import css_fonts from "../../../../fonts.css" with { type: "css" };
import css_form from "./sim-industrial-budget-form.css" with { type: "css" };
import { KINDS_BY_NAME } from "assets";
import { delay } from "utils";
import * as api from "api";
import * as C from "constants";

type SimIndustrialBudgetFormUpdaters = {
  appear: (param: boolean) => boolean;
  is_submitting: (param: boolean) => boolean;
};

const TAX = "taxes";
const FUNDING = "subventions";
const SUBMIT = "Enregistrer";
const OK = "Ok";
const SAVED = `Taxes et financements enregistrés ${C.THUMBS_UP}`;
const SUBMIT_ERROR = "Oups! Un problème est survenu";

const COLOR_MAP = Object.fromEntries(
  Object.keys(KINDS_BY_NAME).map((key, index, array) => {
    const hue = (index * 360) / array.length;
    return [key, `hsl(${hue} 75% 85%)`];
  }),
);

/**
 * form component to be used to manipulate industrial sector taxes and financing.
 */
class SimIndustrialBudgetForm extends UdonComponent<SimIndustrialBudgetFormUpdaters> {
  static css = [css_global, css_fonts, css_form];

  declare industry_budget: KindBudget[];

  render() {
    if (!this.industry_budget) {
      return;
    }

    const button_options: SimButtonSubmitOptions = {
      disabled: true,
      action_wording: OK,
    };

    return this.html /* html */ `
      <form class:make-appearance:=${this.appear} :inert:=${this.is_submitting}>
        <header>
            <h2 class="title-regular--medium has-underline">Secteur industriel et commercial</h2>
        </header>

          ${this.industry_budget.map(
            ({ kind_name, label, tax_rate, funding_rate }, index) => this.html /*html*/ `
              <fieldset class="fieldset" style:=${`--index: ${index}`}>
                <legend class="has-underline--small" style:=${_useKindColor(kind_name)}>${label}</legend>

                <sim-input-range
                    label::=${TAX}
                    name::=${kind_name + ":tax_rate"}
                    value::=${tax_rate}
                ></sim-input-range>
                <sim-input-range
                    label::=${FUNDING}
                    name::=${kind_name + ":funding_rate"}
                    value::=${funding_rate}
                ></sim-input-range>
              </fieldset>
            `,
          )}

        <footer>
          <sim-button-submit options::=${button_options}></sim-button-submit>
        </footer>
      </form>
      `;
  }

  #form!: HTMLFormElement;
  #initial_formdata!: Set<FormDataEntryValue>;
  appear = (toggle = false) => toggle;
  is_submitting = (submitting = false) => submitting;

  async onMounted(): Promise<void> {
    this.#form = this.shadowRoot!.querySelector("form")!;
    this.#initial_formdata = new Set(new FormData(this.#form).values());

    this.#form.addEventListener("change", this);
    this.#form.addEventListener("submit", this);
  }

  async onChange(event: Event) {
    const submit_button = this.shadowRoot!.querySelector<SimButtonSubmit>("sim-button-submit")!;
    const new_formdata = new Set(new FormData(event.currentTarget as HTMLFormElement).values());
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
      await api.updateKindsBudget(formdata);
      await delay(1600);
      this.#initial_formdata = new Set(formdata.keys());
      submit_button.update.state({ loading: false, wording: SAVED });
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

function _useKindColor(kind_name: KindName) {
  return Object.hasOwn(COLOR_MAP, kind_name) ? `--underline-color:${COLOR_MAP[kind_name]}` : "";
}

declare module "components" {
  interface ComponentTagNameMap {
    "sim-industrial-budget-form": SimIndustrialBudgetForm;
  }
}

window.customElements.define("sim-industrial-budget-form", SimIndustrialBudgetForm);

export { SimIndustrialBudgetForm };
