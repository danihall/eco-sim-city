import type { InterpolationHint } from "./compile_template.js";

/**
 * This is just for convenience.
 * @see {@link ./renderTemplate}
 */
const hintSplitter = {
  [Symbol.split](string: string): InterpolationHint | void {
    const [type, name, _index] = string.split(":");

    return { type, name, index: Number(_index) } as InterpolationHint;
  },
};

export { hintSplitter };
