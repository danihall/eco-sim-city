import { instances } from "../_instances/instances.js";
const REGEX_FUNC_NAME = /(?:^|-)([a-z])/g;
const subscribers = {};
const requests = new Map();
class Channel {
    #owner;
    constructor(owner) {
        this.#owner = owner;
    }
    /**
     * Subscribe to a notification from another component.
     * Uses pretty much the same implicit syntax for method's name
     * than the `handleEvent` interface.
     * ```
     * onMounted(){
     *  this.channel.subscribe("app-state-change");
     * }
     *
     * onAppStateChange(data: ChannelEvents["app-state-change"]) {}
     * ```
     */
    subscribe(type) {
        if (!subscribers[type]) {
            subscribers[type] = new Set();
        }
        subscribers[type].add(this.#owner);
    }
    /**
     * Useful if need to manually manage a component's
     * subscriptions and cleanup is needed.
     */
    unSubscribe(type) {
        if (!subscribers[type]) {
            return;
        }
        subscribers[type].delete(this.#owner);
    }
    /**
     * Notify a `ChannelEvents` to all subscribers.
     * ```
     * declare module "components" {
     *  interface ChannelEvents {
     *    "app-state-change": string
     *  }
     * }
     * ```
     * then in the component class:
     * ```
     * this.channel.publish("app-state-change", "whatever");
     * ```
     */
    publish(type, data) {
        if (!subscribers[type]) {
            return;
        }
        const func_name = `on${type.replace(REGEX_FUNC_NAME, (_, t) => t.toUpperCase())}`;
        subscribers[type].forEach((component) => {
            component.handleChannelEvent(func_name, data);
        });
    }
    async request(target, ...fields) {
        const [target_tag, target_id] = target.split("#");
        await customElements.whenDefined(target_tag);
        const requestor_key = this.#owner.key;
        const target_instance = this.#getInstance(target_tag, target_id);
        const target_key = target_instance.key;
        const requestor = `${requestor_key}->${target_key}`;
        const answerer = `${target_key}->${requestor_key}`;
        if (requests.has(answerer)) {
            throw Error(`Circular dependency! "${requestor_key}" must already respond to "${target_key}".
        ${JSON.stringify(Object.fromEntries(requests))}`);
        }
        if (target_instance === this.#owner) {
            throw Error(`"${requestor_key}" cannot request itself.`);
        }
        if (requests.get(requestor) === this.#owner) {
            console.warn(`${requestor_key} already has a pending request to ${target_key}`);
        }
        requests.set(requestor, this.#owner);
        try {
            await target_instance.isReady;
            if (!fields.length) {
                return target_instance;
            }
            return fields.map((item) => target_instance[item]);
        }
        catch (reason) {
            console.error(reason);
        }
        finally {
            requests.delete(requestor);
        }
    }
    /**
     * Throws if no instance was found.
     */
    #getInstance(tag, id) {
        const target_instance = [...instances].find((component) => component.localName === tag && (!id || component.id === id));
        if (!target_instance) {
            const local_tag = id ? `${tag}#${id}` : tag;
            throw Error(`Cannot make request to "${tag}". No instance of "<${local_tag}>" exists!`);
        }
        return target_instance;
    }
    /**
     * Automatically unsubscribe from channel events.
     * Should be called when component is removed (disconnectedCallback).
     */
    dispose() {
        Object.values(subscribers).forEach((subscription_type) => {
            subscription_type.delete(this.#owner);
        });
    }
}
export { Channel };
