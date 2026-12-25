import type { ArtifactName, KindName, SuperKindName } from "assets";
import { KINDS_BY_NAME } from "../assets/mapping_kinds.js";
import { ARTIFACTS_BY_NAME } from "../assets/mapping_artifacts.js";

interface WithSupKindName {
  name: SuperKindName;
}

interface WithKindName {
  kind_name: KindName;
}

interface WithOrdinanceName {
  ordinance: { name: string };
}

interface WithArtifactName {
  name: ArtifactName;
}

/**
 * All following functions are to be used aas a callback in a `Array.prototype.sort/toSorted`.
 */
const intl_collator = new Intl.Collator("en");

function alphabeticOrdinanceName<T extends WithOrdinanceName>(a: T, b: T) {
  return intl_collator.compare(a.ordinance.name, b.ordinance.name);
}

function alphabeticSuperKidName<T extends WithSupKindName>(a: T, b: T) {
  return intl_collator.compare(a.name, b.name);
}

function alphabeticKindName<T extends WithKindName>(a: T, b: T) {
  return intl_collator.compare(a.kind_name, b.kind_name);
}

function ordinalKindID<T extends WithKindName>(a: T, b: T) {
  return KINDS_BY_NAME[a.kind_name] - KINDS_BY_NAME[b.kind_name];
}

function ordinalArtifactId<T extends WithArtifactName>(a: T, b: T) {
  return ARTIFACTS_BY_NAME[a.name] - ARTIFACTS_BY_NAME[b.name];
}

export {
  alphabeticSuperKidName,
  alphabeticOrdinanceName,
  alphabeticKindName,
  ordinalKindID,
  ordinalArtifactId,
};
