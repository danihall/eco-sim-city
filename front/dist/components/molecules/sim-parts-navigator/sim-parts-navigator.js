import { UdonComponent } from "components";
import css_global from "../../../styles.css" with { type: "css" };
import css_parts_navigator from "./sim-parts-navigator.css" with { type: "css" };
import { dashify } from "utils";
class SimPartsNavigator extends UdonComponent {
    static css = [css_global, css_parts_navigator];
    render() {
        if (!this.options?.parts) {
            return;
        }
        if (this.options.styles) {
            this.style.cssText = Object.entries(this.options.styles)
                .map(([key, value]) => `${dashify(key)}:${value}`)
                .join(";");
        }
        const parts_per_row = Math.min(Math.round(Math.sqrt(this.options.parts.length)), 4);
        const is_uneven = this.options.parts.length % parts_per_row !== 0;
        return this.html /* html */ `
      <ul
        class:make-appearance:=${this.appear}
        class:is-uneven:=${is_uneven}
        style:=${`--parts-per-row: ${parts_per_row}`}>
        ${this.options.parts.map((part, index) => this.html /*html*/ `
            <li>
                <input type="radio" name="parts" id:=${index} value:=${part.value} :checked:=${part.selected} />
                <label for:=${index}>
                    <span popovertarget:=${part.value}>${part.display}</span>
                </label>
                <sim-popover
                    options::=${{
            target: part.value,
            text: part.description,
            mode: "hover",
            positionArea: "left center",
        }}
                ></sim-popover>
            </li>`)}
      </ul>
      `;
    }
    appear = (toggle = false) => toggle;
    async onMounted() {
        this.addEventListener("click", this);
        this.shadowRoot.addEventListener("change", this);
    }
    /**
     * This component should only be used in conjunction
     * with `Channel` (via `this.channel.subscribe("part-navigator-change")`).
     */
    onClick(event) {
        event.stopPropagation();
        event.stopImmediatePropagation();
    }
    onChange(event) {
        const input = event.target;
        this.channel.publish("part-navigator-change", input.value);
    }
    onBeforeUnmount() {
        this.shadowRoot.removeEventListener("change", this);
    }
}
window.customElements.define("sim-parts-navigator", SimPartsNavigator);
export { SimPartsNavigator };
