import type { ArtifactName, SuperKindName, TileStatusName } from "assets";

import { HEX_HEIGHT, HEX_WIDTH, TILES_COUNT } from "constants";
import { UdonComponent } from "components";
import * as api from "api";
import * as $ from "assets";
import * as _ from "utils";
import css from "./sim-city.css" with { type: "css" };

declare module "components" {
  interface ComponentTagNameMap {
    "sim-city": SimCity;
  }
}

declare module "components" {
  interface ChannelEvents {
    "city-pointer-event": PointerEvent;
    "update-city-state": Tile[];
    "update-tiles-status": Tile[];
    "update-city-zones": { updated_tiles: Tile[]; super_kind: SuperKindName };
  }
}

type Concrete = true;

type CityData<T = unknown> = {
  artifact_ids: T extends Concrete ? Uint8Array<SharedArrayBuffer> : SharedArrayBuffer;
  anchor_qs: T extends Concrete ? Uint8Array<SharedArrayBuffer> : SharedArrayBuffer;
  anchor_rs: T extends Concrete ? Uint8Array<SharedArrayBuffer> : SharedArrayBuffer;
  artifact_statuses: T extends Concrete ? Uint8Array<SharedArrayBuffer> : SharedArrayBuffer;
  zones: T extends Concrete ? Uint8Array<SharedArrayBuffer> : SharedArrayBuffer;
  foot_traffic: T extends Concrete ? Uint32Array<SharedArrayBuffer> : SharedArrayBuffer;
  car_traffic: T extends Concrete ? Uint32Array<SharedArrayBuffer> : SharedArrayBuffer;
  bus_traffic: T extends Concrete ? Uint32Array<SharedArrayBuffer> : SharedArrayBuffer;
  bicycle_traffic: T extends Concrete ? Uint32Array<SharedArrayBuffer> : SharedArrayBuffer;
  train_traffic: T extends Concrete ? Uint32Array<SharedArrayBuffer> : SharedArrayBuffer;
  subway_traffic: T extends Concrete ? Uint32Array<SharedArrayBuffer> : SharedArrayBuffer;
};

type CameraState = {
  x: number;
  y: number;
  zoom: (typeof ZOOM_LEVELS)[number];
};

const ZOOM_LEVELS = [0.3, 0.4, 0.5, 0.6, 0.85, 1, 1.15, 1.4, 2] as const;

const POINTER_EVENTS = [
  "pointerenter",
  "pointerdown",
  "pointermove",
  "pointerup",
  "pointerleave",
  "click",
] as const;

class SimCity extends UdonComponent {
  static css = [css];

  render() {
    return this.html /* html */ `<slot></slot>`;
  }

  #camera: CameraState = { x: -100, y: -100, zoom: ZOOM_LEVELS[0] };
  #shared_buffers: CityData = {
    artifact_ids: new SharedArrayBuffer(TILES_COUNT * 1),
    anchor_qs: new SharedArrayBuffer(TILES_COUNT * 1),
    anchor_rs: new SharedArrayBuffer(TILES_COUNT * 1),
    artifact_statuses: new SharedArrayBuffer(TILES_COUNT * 1),
    zones: new SharedArrayBuffer(TILES_COUNT * 1),
    foot_traffic: new SharedArrayBuffer(TILES_COUNT * Uint32Array.BYTES_PER_ELEMENT),
    car_traffic: new SharedArrayBuffer(TILES_COUNT * Uint32Array.BYTES_PER_ELEMENT),
    bus_traffic: new SharedArrayBuffer(TILES_COUNT * Uint32Array.BYTES_PER_ELEMENT),
    bicycle_traffic: new SharedArrayBuffer(TILES_COUNT * Uint32Array.BYTES_PER_ELEMENT),
    train_traffic: new SharedArrayBuffer(TILES_COUNT * Uint32Array.BYTES_PER_ELEMENT),
    subway_traffic: new SharedArrayBuffer(TILES_COUNT * Uint32Array.BYTES_PER_ELEMENT),
  };
  #state: CityData<Concrete> = {
    artifact_ids: new Uint8Array(this.#shared_buffers.artifact_ids),
    anchor_qs: new Uint8Array(this.#shared_buffers.anchor_qs),
    anchor_rs: new Uint8Array(this.#shared_buffers.anchor_rs),
    artifact_statuses: new Uint8Array(this.#shared_buffers.artifact_statuses),
    zones: new Uint8Array(this.#shared_buffers.zones),
    foot_traffic: new Uint32Array(this.#shared_buffers.foot_traffic),
    car_traffic: new Uint32Array(this.#shared_buffers.car_traffic),
    bus_traffic: new Uint32Array(this.#shared_buffers.bus_traffic),
    bicycle_traffic: new Uint32Array(this.#shared_buffers.bicycle_traffic),
    train_traffic: new Uint32Array(this.#shared_buffers.train_traffic),
    subway_traffic: new Uint32Array(this.#shared_buffers.subway_traffic),
  };

  async onMounted() {
    try {
      const tiles_bytes = await api.getAllTiles();

      this.#state.artifact_ids.set(tiles_bytes.subarray(0, TILES_COUNT));
      this.#state.anchor_qs.set(tiles_bytes.subarray(TILES_COUNT, TILES_COUNT * 2));
      this.#state.anchor_rs.set(tiles_bytes.subarray(TILES_COUNT * 2, TILES_COUNT * 3));
      this.#state.artifact_statuses.set(tiles_bytes.subarray(TILES_COUNT * 3, TILES_COUNT * 4));
      this.#state.zones.set(tiles_bytes.subarray(TILES_COUNT * 4, TILES_COUNT * 5));

      this.ownerDocument.addEventListener("keydown", this);
      POINTER_EVENTS.forEach((event_name) => this.addEventListener(event_name, this));

      this.channel.subscribe("update-city-state");
      this.channel.subscribe("update-city-zones");
    } catch (reason) {
      console.error(reason);
    }
  }

  handleEvent(event: Event) {
    if (POINTER_EVENTS.includes(event.type as (typeof POINTER_EVENTS)[number])) {
      return this.channel.publish("city-pointer-event", event as PointerEvent);
    }
    super.handleEvent(event);
  }

  onKeydown(event: KeyboardEvent) {
    let should_move = false;

    switch (event.key) {
      case "ArrowUp":
        this.#camera.y -= HEX_HEIGHT * 2;
        should_move = true;
        break;
      case "ArrowRight":
        this.#camera.x += HEX_WIDTH * 2;
        should_move = true;
        break;
      case "ArrowDown":
        this.#camera.y += HEX_HEIGHT * 2;
        should_move = true;
        break;
      case "ArrowLeft":
        this.#camera.x -= HEX_WIDTH * 2;
        should_move = true;
        break;
      case "z":
        this.#camera.zoom =
          ZOOM_LEVELS[(ZOOM_LEVELS.indexOf(this.#camera.zoom) + 1) % ZOOM_LEVELS.length];
        should_move = true;
        break;
    }

    if (should_move) {
      this.channel.publish("grid-render");
      this.channel.publish("render");
    }
  }

  onUpdateCityState(updated_tiles: Tile[]) {
    console.log(updated_tiles);
    const status_id = $.TILE_STATUS_BY_NAME[updated_tiles[0].artifact.status as TileStatusName];

    updated_tiles.forEach((tile) => {
      const anchor_index = _.getTileIndex(tile.anchor.q, tile.anchor.r);
      const tile_index = _.getTileIndex(tile.position.q, tile.position.r);
      const artifact_id = $.ARTIFACTS_BY_NAME[tile.artifact.name];
      const has_free_size = _.hasFreeSize(artifact_id);

      this.#state.artifact_ids[tile_index] =
        tile_index === anchor_index || has_free_size ? artifact_id : 0;
      this.#state.anchor_qs[tile_index] = tile.anchor.q;
      this.#state.anchor_rs[tile_index] = tile.anchor.r;
      this.#state.artifact_statuses[tile_index] = status_id;
      this.#state.zones[tile_index] = $.SUPER_KINDS_BY_NAME[tile.super_kind];
    });

    this.channel.publish("render");
  }

  onUpdateTilesStatus(updated_tiles: Tile[]) {
    console.log(updated_tiles);
    const status_id = $.TILE_STATUS_BY_NAME[updated_tiles[0].artifact.status as TileStatusName];

    updated_tiles.forEach((tile) => {
      const tile_index = _.getTileIndex(tile.position.q, tile.position.r);

      this.#state.artifact_statuses[tile_index] = status_id;
    });

    this.channel.publish("render");
  }

  onUpdateCityZones(params: { updated_tiles: Tile[]; super_kind: SuperKindName }) {
    const { updated_tiles, super_kind } = params;
    const super_kind_id = $.SUPER_KINDS_BY_NAME[super_kind];
    const status_id = $.TILE_STATUS_BY_NAME[updated_tiles[0].artifact.status as TileStatusName];

    updated_tiles.forEach((tile) => {
      const tile_index = _.getTileIndex(tile.position.q, tile.position.r);

      this.#state.artifact_statuses[tile_index] = status_id;
      this.#state.zones[tile_index] = super_kind_id;
    });

    this.channel.publish("render");
  }

  get state(): Readonly<CityData<Concrete>> {
    return this.#state;
  }

  get sharedBuffers(): Readonly<CityData> {
    return this.#shared_buffers;
  }

  get camera(): Readonly<CameraState> {
    return this.#camera;
  }
}

window.customElements.define("sim-city", SimCity);

export type { Concrete, CityData, CameraState };
export { SimCity };
