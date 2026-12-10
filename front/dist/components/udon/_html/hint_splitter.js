import * as C from "./constants.js";
const REGEX_INTERPOLATION_EFFECTIVE_TYPE = new RegExp(`${[C.TEXT_OR_ELEMENT, C.ATTR_STD, C.ATTR_BOOL, C.CLASS_BOOL, C.DATA].join("|")}`);
const hintSplitter = {
    [Symbol.split](string) {
        const [type, name, _index] = string.split(":");
        if (!REGEX_INTERPOLATION_EFFECTIVE_TYPE.test(type)) {
            console.warn(`unknown interpolation in HTML comment: <!--${type}-->.\nLeft comment as is.`);
            return;
        }
        return {
            type,
            name,
            index: Number(_index),
        };
    },
};
export { hintSplitter };
