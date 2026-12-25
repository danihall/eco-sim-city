import { KINDS_BY_NAME } from "../assets/mapping_kinds.js";
import { ARTIFACTS_BY_NAME } from "../assets/mapping_artifacts.js";
/**
 * All following functions are to be used aas a callback in a `Array.prototype.sort/toSorted`.
 */
const intl_collator = new Intl.Collator("en");
function alphabeticOrdinanceName(a, b) {
    return intl_collator.compare(a.ordinance.name, b.ordinance.name);
}
function alphabeticSuperKidName(a, b) {
    return intl_collator.compare(a.name, b.name);
}
function alphabeticKindName(a, b) {
    return intl_collator.compare(a.kind_name, b.kind_name);
}
function ordinalKindID(a, b) {
    return KINDS_BY_NAME[a.kind_name] - KINDS_BY_NAME[b.kind_name];
}
function ordinalArtifactId(a, b) {
    return ARTIFACTS_BY_NAME[a.name] - ARTIFACTS_BY_NAME[b.name];
}
export { alphabeticSuperKidName, alphabeticOrdinanceName, alphabeticKindName, ordinalKindID, ordinalArtifactId, };
