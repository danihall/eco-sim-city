import { UdonComponent } from "components";
import * as _ from "utils";
import * as api from "api";
const ORDINANCES = "arrêtés municipaux";
const INDUSTRIAL = "industrie et commerce";
const RESIDENTIAL = "résidences";
const PUBLIC_SYS = "services publics";
const NAV_STYLES = {
    position: "absolute",
    bottom: "calc(100% + 16px)",
    left: "var(--padding-x-large)",
};
/**
 * Renderless component that allows to manage budget for differents parts:
 * - ordinances
 * - PublicSystmes fundings
 * - Residential taxes
 * - Industrial taxes & funding
 */
class SimManageBudget extends UdonComponent {
    #budget_parts = {
        [ORDINANCES]: { display: "\u2654", func: this.#showOrdinances },
        [INDUSTRIAL]: { display: "\u262f", func: this.#showIndustrial },
        [RESIDENTIAL]: { display: "\u2636", func: this.#showResidential },
        [PUBLIC_SYS]: { display: "\u267a", func: this.#showPublicSystems },
    };
    #dialog_generic;
    #last_seen_part = ORDINANCES;
    async onMounted() {
        this.#dialog_generic = await this.channel.request("sim-dialog#generic");
        this.channel.subscribe("menu-state-change");
    }
    /**
     * Only activates if user has activated the "budget" action from the menu.
     */
    async onMenuStateChange({ selected_action, selected_item }) {
        const should_show_budget = selected_action === "manage-budget" && selected_item === "all";
        if (!should_show_budget) {
            return this.channel.unSubscribe("part-navigator-change");
        }
        const parts_navigator = this.html /*html*/ `
          <sim-parts-navigator options::=${this.#navigatorOptions}></sim-parts-navigator>`;
        this.#dialog_generic.update.styles({ marginTop: "18vh", width: "580px" });
        this.#dialog_generic.update.static_content(parts_navigator);
        this.channel.subscribe("part-navigator-change");
        await this.#budget_parts[this.#last_seen_part].func.call(this);
        (await this.channel.request("sim-parts-navigator")).update.appear(true);
    }
    /**
     * We want the parts navigator to be above the dialog visually.
     */
    get #navigatorOptions() {
        const budget_parts = Object.entries(this.#budget_parts).map(([key, { display }]) => ({
            value: key,
            display,
            description: key,
            selected: this.#last_seen_part === key,
        }));
        return { parts: budget_parts, styles: NAV_STYLES };
    }
    /**
     * Show one the 4 forms in the same *<dialog>*.
     */
    onPartNavigatorChange(new_part) {
        this.#budget_parts[new_part]?.func?.call(this);
    }
    /**
     * Await *<dialog>* opening animation and display ordinances.
     */
    async #showOrdinances() {
        try {
            const all_ordinances = (await api.getAllOrdinances()).sort(_.alphabeticOrdinanceName);
            const ordinances_form = this.html /*html*/ `
          <sim-ordinance-form ordinances::=${all_ordinances}></sim-ordinance-form>`;
            this.#dialog_generic.update.dynamic_content(ordinances_form);
            await this.#dialog_generic.show();
            (await this.channel.request("sim-ordinance-form")).update.appear(true);
        }
        catch (reason) {
            console.error(reason);
        }
        finally {
            this.#last_seen_part = ORDINANCES;
        }
    }
    /**
     * Await *<dialog>* opening animation and display industrial form.
     */
    async #showIndustrial() {
        try {
            const industry_budget = (await api.GetAllKindsBudget())
                .filter(({ super_kind_name }) => super_kind_name === "Industrial")
                .sort(_.alphabeticKindName);
            const industry_form = this.html /*html*/ `
          <sim-industrial-budget-form industry_budget::=${industry_budget}></sim-industrial-budget-form>`;
            this.#dialog_generic.update.dynamic_content(industry_form);
            await this.#dialog_generic.show();
            (await this.channel.request("sim-industrial-budget-form")).update.appear(true);
        }
        catch (reason) {
            console.error(reason);
        }
        finally {
            this.#last_seen_part = INDUSTRIAL;
        }
    }
    /**
     * Await *<dialog>* opening animation and display residential form.
     */
    async #showResidential() {
        try {
            const residential_budget = (await api.GetAllKindsBudget())
                .filter(({ super_kind_name }) => super_kind_name === "Residential")
                .sort(_.ordinalKindID);
            const industry_form = this.html /*html*/ `
          <sim-residential-budget-form residential_budget::=${residential_budget}></sim-residential-budget-form>`;
            this.#dialog_generic.update.dynamic_content(industry_form);
            await this.#dialog_generic.show();
            (await this.channel.request("sim-residential-budget-form")).update.appear(true);
        }
        catch (reason) {
            console.error(reason);
        }
        finally {
            this.#last_seen_part = RESIDENTIAL;
        }
    }
    /**
     * Await *<dialog>* opening animation and display public systems form.
     */
    async #showPublicSystems() {
        try {
            const public_systems_budget = (await api.GetAllKindsBudget())
                .filter(({ super_kind_name }) => super_kind_name === "PublicSystems")
                .sort(_.alphabeticKindName);
            const public_systems_form = this.html /*html*/ `
          <sim-public-sys-budget-form public_systems_budget::=${public_systems_budget}></sim-public-sys-budget-form>`;
            this.#dialog_generic.update.dynamic_content(public_systems_form);
            await this.#dialog_generic.show();
            (await this.channel.request("sim-public-sys-budget-form")).update.appear(true);
        }
        catch (reason) {
            console.error(reason);
        }
        finally {
            this.#last_seen_part = PUBLIC_SYS;
        }
    }
}
window.customElements.define("sim-manage-budget", SimManageBudget);
export { SimManageBudget };
