/**
 * This is just for convenience.
 * @see {@link ./renderTemplate}
 */
const hintSplitter = {
    [Symbol.split](string) {
        const [type, name, _index] = string.split(":");
        return { type, name, index: Number(_index) };
    },
};
export { hintSplitter };
