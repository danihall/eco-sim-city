/**
 * These could be numbers for slightly better performance but that's not the point.
 */
const TEXT_OR_ELEMENT = "text_or_el";
const ATTR_STD = "attr_std";
const ATTR_BOOL = "attr_bool";
const CLASS_BOOL = "class_bool";
const DATA = "data";

type HintType =
  typeof TEXT_OR_ELEMENT | typeof ATTR_STD | typeof ATTR_BOOL | typeof CLASS_BOOL | typeof DATA;

export type { HintType };
export { TEXT_OR_ELEMENT, ATTR_STD, ATTR_BOOL, CLASS_BOOL, DATA };
