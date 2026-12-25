const updates_tick = new Set();
/**
 * This function returns a callback which will be bound to a `Node` of the compiled template.
 * Each time the callback is called via `component.update(callback_name)`,
 * it will be executed directly on the DOM.
 * With a simple Set, a mechanism is provided to ensure no circular updates can happen.
 */
function registerUpdater(callback) {
    const updater = (...params) => {
        if (updates_tick.has(updater)) {
            return;
        }
        const is_initiator = updates_tick.size === 0;
        updates_tick.add(updater);
        try {
            callback(...params);
        }
        finally {
            if (is_initiator) {
                updates_tick.clear();
            }
        }
    };
    return updater;
}
export { registerUpdater };
