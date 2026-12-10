import type { KindName } from "src/assets/mapping_kinds.ts";
import type { ArtifactName } from "src/assets/mapping_artifacts.ts";
import type { SuperKindName } from "src/assets/mapping_super_kinds.ts";

declare global {
  type LoginResponse = {
    city_id: number;
  };

  type gameLoop = "artifacts_placing_loop" | "artifacts_completion_loop";

  type SSEPayload = {
    game_loop_name: gameLoop;
    body: any;
  };

  type Coordinates = {
    q: number;
    r: number;
  };

  type PixelCoordinates = {
    x: number;
    y: number;
  };

  type ArtifactInstance = {
    label: string;
    name: ArtifactName;
    status: TileStatusName;
  };

  type Tile = {
    artifact: ArtifactInstance;
    position: Coordinates;
    anchor: Coordinates;
    super_kind: SuperKindName;
  };

  type Sprite = {
    x: number;
    y: number;
    width: number;
    height: number;
  };

  type OrdinanceType = "DrugPrevention" | "PassCulture" | "VSSCampaign" | "FreeBicycles";

  type KindBudget = {
    label: string;
    super_kind_name: SuperKindName;
    kind_name: KindName;
    tax_rate: number;
    funding_rate: number;
  };

  type Ordinance = {
    ordinance: {
      name: OrdinanceType;
      label: string;
      description: string;
    };
    total_cost: number;
    is_enacted: boolean;
  };
}

export {};
