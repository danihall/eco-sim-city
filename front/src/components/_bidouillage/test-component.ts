import { UdonComponent } from "components";

declare module "components" {
  interface ComponentTagNameMap {
    "test-component": TestComponent;
  }
}

type TestUpdaters = {
  class_name: <T extends string>(param: T) => T;
  slotted_content: <T extends DocumentFragment | null>(param: T) => T;
  content_1: <T extends string[] | null>(param: T) => DocumentFragment[] | null;
  content_2: <T extends DocumentFragment | null>(param: T) => T;
  count: <T extends number>(param: T) => T;
};

class TestComponent extends UdonComponent<TestUpdaters> {
  render() {
    return this.html /* html */ `
      <!--<div style="border: 2px solid lightblue;" class:=${this.class_name}>-->
      <div>
          <!--<sim-input-range name=""></sim-input-range>-->
      </div>

        <slot>
            ${this.slotted_content}
            ${this.content_1}
            ${this.content_2}
        </slot>

          <p>
            wesh=${this.count}
          </p>
          <div class:=${this.class_name}>yo</div>
          <sub-component data::=${this.some_data}></sub-component>

          <!--<section>
            <div>
            </div>
          </section>-->
      </div>
      `;
  }

  class_name = (name = "test-container") => name;
  slotted_content = (content = this.html`<div class="is-slotted">give me bacon</div>`) => content;
  content_1 = (content: string[] | null = null) =>
    content?.map((item) => this.html`<div>element content 1 ${item}</div>`);
  content_2 = (
    content = this.html`<div style="background-color: lightblue">element content 2</div>`,
  ) => content;
  count = (count = "") => count;
  some_data = Object.create(null);

  async onMounted() {
    this.update.slotted_content(this.html`<span>give me more bacon</span>`);
    this.update.content_1(["d", "e", "f", "g"]);
    this.update.content_2(this.html`<div style="background-color: orange">element content 2</div>`);
  }
}

window.customElements.define("test-component", TestComponent);

export { TestComponent };
