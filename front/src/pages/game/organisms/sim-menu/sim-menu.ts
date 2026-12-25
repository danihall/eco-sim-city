import type { KindName, SuperKindName } from "assets";
import type { ChannelEvents, Part, SimPartsNavigatorOptions, SimPopoverOptions } from "components";
import type { Sprites } from "../../atoms/sim-canvas/workers/_index.js";

import { UdonComponent, SimDialog } from "components";
import * as api from "api";
import * as _ from "utils";
import css_global from "../../../../styles.css" with { type: "css" };
import css_menu from "./sim-menu.css" with { type: "css" };

type MenuState = {
  selected_action: string | void;
  selected_item: string | void;
};

declare module "components" {
  interface ComponentTagNameMap {
    "sim-menu": SimMenu;
  }
}

declare module "components" {
  interface ChannelEvents {
    "menu-state-change": MenuState;
  }
}

const NAV_STYLES = {
  position: "absolute",
  bottom: "calc(100% + 16px)",
  left: "var(--padding-x-large)",
} as const;

const ZONE_ICONS: Partial<Record<SuperKindName, string>> = {
  Industrial: "\u2749",
  Residential: "\u273f",
} as const;

const TOOLTIP_OPTS: Partial<SimPopoverOptions> = {
  mode: "hover",
  positionArea: "left center",
} as const;

let actionable_zones: ActionableZone[];
let constructible_buildings: ConstructibleArtifacts[];
let constructible_natural_artifacts: ConstructibleArtifacts;
let constructible_transport_network: ConstructibleArtifacts;

try {
  [
    actionable_zones,
    constructible_buildings,
    constructible_natural_artifacts,
    constructible_transport_network,
  ] = await Promise.all([
    api.getActionableZones(),
    api.getConstructibleBuildings(),
    api.getConstructibleNaturalArtifacts(),
    api.getConstructibleTransportNetwork(),
  ]);

  actionable_zones.sort(_.alphabeticSuperKidName);
  constructible_buildings.forEach((item) => item.artifacts.sort(_.ordinalArtifactId));
  constructible_buildings.sort(_.alphabeticKindName);
  constructible_natural_artifacts.artifacts.sort(_.ordinalArtifactId);
  constructible_transport_network.artifacts.sort(_.ordinalArtifactId);
} catch (reason) {
  console.error(reason);
}

class SimMenu extends UdonComponent {
  static css = [css_global, css_menu];

  render() {
    return this.html /*html*/ `
        <section data-action="update-zoning" class="title-light--small">
            <header>Zoner</header>
            <div>
            ${actionable_zones.map(
              (zone) => this.html /*html*/ `
                  <button data-item:=${zone.name}>
                    <span popovertarget:=${zone.name + "pop"}=>${ZONE_ICONS[zone.name]}</span>
                    <sim-popover
                        options::=${{
                          target: zone.name + "pop",
                          text: zone.label,
                          ...TOOLTIP_OPTS,
                        }}
                    ></sim-popover>
                  </button>`,
            )}
            </div>
        </section>

        <section data-action="build-artifact" class="title-light--small">
            <header>Construire</header>
            <div>
                <button data-dialog-id="trees">
                    <span popovertarget="trees-pop">\u2766</span>
                    <sim-popover
                        options::=${{
                          target: "trees-pop",
                          text: constructible_natural_artifacts.kind_label,
                          ...TOOLTIP_OPTS,
                        }}
                    ></sim-popover>
                </button>
                <button data-dialog-id="buildings">
                    <span popovertarget="building-pop">\u2602</span>
                    <sim-popover
                        options::=${{
                          target: "building-pop",
                          text: "bâtiments de service publics",
                          ...TOOLTIP_OPTS,
                        }}
                    ></sim-popover>
                </button>
            </div>

            <sim-dialog id="trees" options::=${{ marginTop: "18vh" }}></sim-dialog>

            <sim-dialog id="buildings" options::=${{ marginTop: "22vh", width: "752px" }}>
                <sim-parts-navigator slot="static" options::=${this.#navigatorOptions}></sim-parts-navigator>
            </sim-dialog>
        </section>

        <section data-action="build-pathway" class="title-light--small">
            <header>Aménager</header>
            <div>
                <button data-dialog-id="transport">
                    <span popovertarget="transport-pop">\u27a0</span>
                    <sim-popover
                        options::=${{
                          target: "transport-pop",
                          text: "infrastructures de transport",
                          ...TOOLTIP_OPTS,
                        }}
                    ></sim-popover>
                </button>
            </div>

            <sim-dialog id="transport" options::=${{ marginTop: "18vh" }}></sim-dialog>
        </section>

        <section data-action="revert" class="title-light--small">
            <header>Démolir</header>
            <div>
                <button data-item="artifact">
                    <span popovertarget="artifact-pop">\u267e</span>
                    <sim-popover
                        options::=${{
                          target: "artifact-pop",
                          text: "détruire un bâtiment",
                          ...TOOLTIP_OPTS,
                        }}
                    ></sim-popover>
                </button>
                <button data-item="zoning">
                    <span popovertarget="zoning-pop">\u2756</span>
                    <sim-popover
                        options::=${{
                          target: "zoning-pop",
                          text: 'remettre une zone à l"état naturel',
                          ...TOOLTIP_OPTS,
                        }}
                    ></sim-popover>
                </button>
            </div>
        </section>

        <section data-action="manage-budget" class="title-light--small">
            <header>Budgéter</header>
            <div>
                <button data-item="all">
                    <span popovertarget="manage-budget-pop">\u270d</span>
                    <sim-popover
                        options::=${{
                          target: "manage-budget-pop",
                          text: "prendre des arrêtés municipaux et affiner les taxes et financements",
                          ...TOOLTIP_OPTS,
                        }}
                    ></sim-popover>
                </button>
            </div>
        </section>

        <section data-action="query" class="title-light--small" hidden>
            <header>Requêter</header>
            <div>
                <button data-item="traffic">
                    <span popovertarget="query-pop">\u2706</span>
                    <sim-popover
                        options::=${{
                          target: "query-pop",
                          text: "visualiser les données de la ville",
                          ...TOOLTIP_OPTS,
                        }}
                    ></sim-popover>
                </button>
            </div>
        </section>

        <section data-action="user" class="title-light--small">
            <header>\u263b</header>
            <div>
                <button data-item="logout">
                    <span popovertarget="logout-pop">\u2690</span>
                    <sim-popover
                        options::=${{
                          target: "logout-pop",
                          text: "se déconnecter",
                          ...TOOLTIP_OPTS,
                        }}
                    ></sim-popover>
                </button>
            </div>
        </section>`;
  }

  #state: MenuState = {
    selected_action: undefined,
    selected_item: undefined,
  };
  #sprites!: Sprites<"artifacts">;
  #last_seen_building_kind: KindName = "PowerSystems";

  async onMounted() {
    [this.#sprites] = await this.channel.request("sim-canvas", "spritesArtifacts");

    const dialog_natural_artifacts = await this.channel.request("sim-dialog#trees");
    const dialog_transport_network = await this.channel.request("sim-dialog#transport");

    dialog_natural_artifacts.update.static_content(this.html`
      <sim-menu-artifacts id="trees" options::=${{
        ...constructible_natural_artifacts,
        sprites: this.#sprites,
      }}></sim-menu-artifacts>`);
    dialog_transport_network.update.static_content(this.html`
      <sim-menu-artifacts id="transport" options::=${{
        ...constructible_transport_network,
        sprites: this.#sprites,
      }}></sim-menu-artifacts>`);

    this.channel.subscribe("dialog-closed");
    this.shadowRoot!.addEventListener("click", this);
  }

  onDialogClosed(dialog: SimDialog) {
    if (this.shadowRoot!.contains(dialog)) {
      this.channel.unSubscribe("part-navigator-change");
      this.#state.selected_action = "";
      this.#state.selected_item = "";
    }
  }

  /**
   * "data-dialog-id" is only used for bulding Natural|PublicSystems (buildings and transport network).
   */
  async onClick(event: PointerEvent) {
    const target = event.target as HTMLElement;
    const action = target.closest<HTMLElement>("[data-action]")?.dataset?.action;
    const item = target.closest<HTMLElement>("[data-item]")?.dataset?.item;
    const dialog_id = target.closest<HTMLElement>("[data-dialog-id]")?.dataset?.dialogId;

    if (dialog_id) {
      this.#manageConstruction(dialog_id);
    }

    this.#state.selected_action = action;
    this.#state.selected_item = item;

    if (action && item) {
      if (this.shadowRoot!.activeElement instanceof SimDialog) {
        (this.shadowRoot!.activeElement as SimDialog).hide();
      }

      this.channel.publish("menu-state-change", this.state);
    }
  }

  /**
   * Opens sub-menu for actions that should be displayed in a `<sim-dialog>`.
   * These actions require a dialog because we need to show images of artifacts,
   * arranged in clear way.
   */
  async #manageConstruction(dialog_id: string) {
    const effective_dialog = await this.channel.request(`sim-dialog#${dialog_id}`);

    if (dialog_id !== "buildings") {
      const sub_menu = await this.channel.request(`sim-menu-artifacts#${dialog_id}`);
      await effective_dialog.show();
      sub_menu.update.appear(true);
      return;
    }

    const buildings_to_display = this.html /*html*/ `
      <sim-menu-artifacts id="buildings" options::=${{
        ...constructible_buildings.find(
          ({ kind_name }) => kind_name === this.#last_seen_building_kind,
        ),
        sprites: this.#sprites,
      }}></sim-menu-artifacts>`;

    this.channel.subscribe("part-navigator-change");

    effective_dialog.update.dynamic_content(buildings_to_display);
    await effective_dialog.show();
    (await this.channel.request(`sim-menu-artifacts#${dialog_id}`)).update.appear(true);
  }

  /**
   * We need to deal with different kinds of constructible artifacts,
   * the `<sim-parts-navigator>` sends us the relevant kind to display.
   */
  async onPartNavigatorChange(data: ChannelEvents["part-navigator-change"]) {
    const buildings_dialog = await this.channel.request(`sim-dialog#buildings`);
    const new_buildings = constructible_buildings[Number(data)];
    const buildings_to_display = this.html /*html*/ `
      <sim-menu-artifacts id="buildings" options::=${{ ...new_buildings, sprites: this.#sprites }}>
      </sim-menu-artifacts>`;

    buildings_dialog.update.dynamic_content(buildings_to_display);
    (await this.channel.request(`sim-menu-artifacts#buildings`)).update.appear(true);
    this.#last_seen_building_kind = new_buildings.kind_name;
  }

  get #navigatorOptions(): Readonly<SimPartsNavigatorOptions> {
    const parts = constructible_buildings.map<Part>((item, index) => ({
      value: index.toString(),
      display: index.toString(),
      description: item.kind_label,
      selected: this.#last_seen_building_kind === item.kind_name,
    }));

    return { parts, styles: NAV_STYLES };
  }

  get state(): Readonly<MenuState> {
    return this.#state;
  }

  onBeforeUnmount() {
    this.shadowRoot!.removeEventListener("click", this);
  }
}

window.customElements.define("sim-menu", SimMenu);

export type { MenuState };
export { SimMenu };
