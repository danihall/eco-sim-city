import { UdonComponent } from "components";
import css_menu_artifact_item from "./sim-menu-artifact-item.css" with { type: "css" };

declare module "components" {
  interface ComponentTagNameMap {
    "sim-menu-artifact-item": SimMenuArtifactItem;
  }
}

type SimMenuArtifactItemOptions = {
  label: string;
  name: string;
  description: string;
  image: ImageBitmap;
};

class SimMenuArtifactItem extends UdonComponent {
  static css = [css_menu_artifact_item];
  static useShadowDOM = false;

  declare options: SimMenuArtifactItemOptions | null;

  render() {
    const popover = (pop_target: string, description: string | void) => this.html /*html*/ `
        <button type="button" class="text-light--small" popovertarget:=${pop_target}>&#65110;</button>
        <sim-popover options::=${{ target: pop_target, text: description ?? "" }}></sim-popover>`;

    return this.html /* html */ `
      <figure>
          <canvas></canvas>

          <figcaption>
              <span class="title-regular--small">${this.options?.label}</span>
              ${popover(this.options?.name + "pop", this.options?.description)}
          </figcaption>
      </figure>`;
  }

  async onMounted() {
    const image = this.options?.image;
    if (!image) {
      return;
    }

    const canvas = this.querySelector("canvas")!;
    const ctx = canvas.getContext("2d")!;

    ctx.imageSmoothingEnabled = false;
    canvas.width = image.width * 1.5;
    canvas.height = image.height * 1.5;

    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  }
}

window.customElements.define("sim-menu-artifact-item", SimMenuArtifactItem);

export { SimMenuArtifactItem };
