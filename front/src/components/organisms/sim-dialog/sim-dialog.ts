import { UdonComponent } from "components";
import css_global from "../../../styles.css" with { type: "css" };
import css_fonts from "../../../fonts.css" with { type: "css" };
import css_dialog from "./sim-dialog.css" with { type: "css" };
import { dashify } from "utils";

declare module "components" {
  interface ComponentTagNameMap {
    "sim-dialog": SimDialog;
  }
}

declare module "components" {
  interface ChannelEvents {
    "dialog-closed": SimDialog;
  }
}

type SimDialogUpdaters = {
  static_content: (param: DocumentFragment | null) => DocumentFragment | null;
  dynamic_content: (
    param: DocumentFragment | DocumentFragment[] | null,
  ) => DocumentFragment | DocumentFragment[] | null;
  styles: (param: Partial<CSSStyleProperties> | null) => string;
};

class SimDialog extends UdonComponent<SimDialogUpdaters> {
  static css = [css_global, css_fonts, css_dialog];

  declare options: Partial<CSSStyleProperties> | null;

  render() {
    const dialog_id = this.id ?? "";

    return this.html /*html*/ `
      <dialog id:=${dialog_id} style:=${this.styles}>
        <button commandfor:=${dialog_id} command="close" class="text-light">fermer</button>

        <div>
            <slot name="static">${this.static_content}</slot>
            <slot name="dynamic">${this.dynamic_content}</slot>
        </div>
      </dialog>
      `;
  }

  #dialog!: HTMLDialogElement;
  #previous_height!: number;

  static_content: SimDialogUpdaters["static_content"] = (html = null) => html;
  dynamic_content: SimDialogUpdaters["dynamic_content"] = (html = null) => html;
  styles = (style_props = this.options) =>
    Object.entries(style_props ?? {})
      .map(([key, value]) => `${dashify(key)}:${value}`)
      .join(";");

  async onMounted(): Promise<void> {
    this.#dialog = this.shadowRoot!.querySelector("dialog")!;
    this.#dialog.addEventListener("close", this);
    this.#dialog.addEventListener("click", this);
    this.shadowRoot!.addEventListener("slotchange", this);
  }

  onClose() {
    this.update.dynamic_content(null);
    if (!this.options) {
      this.update.styles(null);
    }
    this.channel.publish("dialog-closed", this);
  }

  onClick(event: PointerEvent) {
    if (event.composedPath()[0] === this.#dialog && this.#dialog.open) {
      this.#dialog.close();
    }
  }

  onSlotchange(event: Event) {
    const slot = event.target as HTMLSlotElement;

    if (slot.name !== "dynamic") {
      return;
    }

    if (slot.assignedElements().length) {
      const content_container = this.#dialog.querySelector("div")!;
      const new_height = content_container.getBoundingClientRect().height;

      if (this.#dialog.open) {
        if (this.#previous_height && this.#previous_height !== new_height) {
          content_container.animate(
            [{ height: `${this.#previous_height}px` }, { height: `${new_height}px` }],
            {
              duration: 140,
              easing: "ease-out",
            },
          );
        }

        this.#previous_height = new_height;
      }
    }
  }

  show() {
    const { promise, resolve } = Promise.withResolvers<void>();
    this.addEventListener("keydown", this);

    if (this.#dialog.open) {
      resolve();
      return promise;
    }

    this.#dialog.addEventListener("animationend", resolve as () => void, { once: true });
    this.#dialog.showModal();
    this.#dialog.querySelector("div")!.scrollTop = 0;

    return promise;
  }

  onKeydown(event: KeyboardEvent) {
    event.stopPropagation();
    event.stopImmediatePropagation();
  }

  hide() {
    this.#dialog.close();
  }

  /**
   * Unused for now, oh well.
   */
  clear() {
    this.update.static_content(null);
    this.update.dynamic_content(null);
    this.update.styles(null);
  }

  onBeforeUnmount() {
    this.channel.publish("dialog-closed", this);
    this.#dialog.removeEventListener("close", this);
    this.#dialog.removeEventListener("click", this);
    this.shadowRoot!.removeEventListener("slotchange", this);
    this.removeEventListener("keydown", this);
  }
}

window.customElements.define("sim-dialog", SimDialog);

export { SimDialog };
