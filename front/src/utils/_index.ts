export type { Chunk, TilePositionWithIndex } from "./iterators.js";

export { chunkIterator, pathIterator, getOrderedChunk, getChunkTilesCount } from "./iterators.js";
export {
  cubeRound,
  pixelToHex,
  getTileIndex,
  getPositionFromPointer,
  computeDistance,
} from "./conversions.js";
export { dashify } from "./dashify.js";
export { delay } from "./delay.js";
export { hasFreeSize } from "./has_free_size.js";
export {
  alphabeticSuperKidName,
  alphabeticOrdinanceName,
  alphabeticKindName,
  ordinalKindID,
  ordinalArtifactId,
} from "./intl_compare.js";
export { setCityID, getCityID, removeCityID } from "./city_id.js";
