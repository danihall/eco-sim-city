import type { InterpolationHint } from "./compile_template.js";
import { DATA } from "./constants.js";

/**
 * An interpolation that is a `function` is considered reactive.
 * It will be added to component.update object.
 * Note that a component can perfectly add other function in its `update` field,
 * as long as the function's name does not clash with interpolations function.
 * Or else, it will be overriden by the interpolation function (detected by the *renderer*).
 */
function getInterpolationConfig(type: InterpolationHint["type"], interpolation: unknown) {
  const is_reactive = type !== DATA && typeof interpolation === "function";

  if (is_reactive) {
    const callback = interpolation as Function;
    const initial_data = callback();

    return { callback, initial_data };
  } else {
    const initial_data = interpolation;
    return { callback: null, initial_data };
  }
}
export { getInterpolationConfig };
