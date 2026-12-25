import * as C from "./constants.js";
import { getInterpolationConfig } from "./get_interpolation_config.js";
import { checkPotentialCorrectSlotUsage } from "./check_slot_usage.js";
import { compileTemplate } from "./compile_template.js";
import { hintSplitter } from "./hint_splitter.js";
import { registerUpdater } from "./register_updater.js";
import * as errors from "./errors.js";
const templates_cache = new WeakMap();
/**
 *
 * **rendering**
 *
 * A magic thing about tagged template literals is that
 * we can use the static `parts` of a tagged template as a unique key for a template.
 * This key will be the same for all instances of a same component,
 * so every instances of a given component share the same underlying template.
 * @see https://viperhtml.js.org/hyperhtml/documentation/#introduction-1
 *
 * **updating**
 *
 * We can use the comments priorly inserted in a template as "hints"
 * to bind reactive values directly to the DOM via functions and
 * a pre-defined update type (`TEXT`, `ATTR_STD`, `ATTR_BOOL`, `CLASS_BOOL`, `DATA`).
 *
 * So no virtual DOM is needed: every time a function bound to a
 * component instance's prop is called, we just simply execute the function
 * that "remembers" what DOM node we want to target, thanks to the closure.
 *
 * We just need to walk the template and find Comments that will tell the relevant update type.
 * Once all updates are hooked, return the `DocumenFragment` which will be inserted in the DOM.
 * FIXME write a small polyfill for `getOrInsertComputed`
 */
function renderTemplate(component, parts, ...interpolations) {
    const template = templates_cache.getOrInsertComputed(parts, compileTemplate);
    const fragment = document.importNode(template.content, true);
    const tree_walker = document.createTreeWalker(fragment, NodeFilter.SHOW_COMMENT);
    let node = tree_walker.nextNode();
    while (node) {
        const comment = node;
        // @ts-expect-error
        const hint = comment.nodeValue.split(hintSplitter);
        if (!hint) {
            node = tree_walker.nextNode();
            continue;
        }
        const { type, name, index } = hint;
        const { callback, initial_data } = getInterpolationConfig(type, interpolations[index]);
        if (callback?.name in component.update) {
            console.warn(errors.callback_already_exists(callback.name, component));
        }
        const target_element = fragment.querySelector(`[__i${index}="${index}"]`);
        switch (type) {
            case C.CLASS_BOOL: {
                target_element.classList.toggle(name, initial_data);
                if (callback) {
                    component[`_${callback.name}`] = initial_data;
                    component.update[callback.name] = registerUpdater((...params) => {
                        const new_data = callback(...params);
                        target_element.classList.toggle(name, new_data);
                        component[`_${callback.name}`] = new_data;
                    });
                }
                node = tree_walker.nextNode();
                comment.remove();
                break;
            }
            case C.ATTR_BOOL: {
                target_element.toggleAttribute(name, initial_data);
                if (callback) {
                    component[`_${callback.name}`] = initial_data;
                    component.update[callback.name] = registerUpdater((...params) => {
                        const new_data = callback(...params);
                        target_element.toggleAttribute(name, new_data);
                        component[`_${callback.name}`] = new_data;
                    });
                }
                node = tree_walker.nextNode();
                comment.remove();
                break;
            }
            case C.ATTR_STD: {
                _setAttributeValue(name, initial_data, target_element);
                if (callback) {
                    component[`_${callback.name}`] = initial_data;
                    component.update[callback.name] = registerUpdater((...params) => {
                        const new_data = callback(...params);
                        _setAttributeValue(name, new_data, target_element);
                        component[`_${callback.name}`] = new_data;
                    });
                }
                node = tree_walker.nextNode();
                comment.remove();
                break;
            }
            case C.DATA: {
                if (!target_element) {
                    console.error(errors.target_element_not_found(name, component));
                    node = tree_walker.nextNode();
                    comment.remove();
                    break;
                }
                if (typeof initial_data === "function") {
                    console.error(errors.func_in_data_prop(initial_data.name, name, component));
                    node = tree_walker.nextNode();
                    comment.remove();
                    break;
                }
                target_element[name] = initial_data;
                node = tree_walker.nextNode();
                comment.remove();
                break;
            }
            case C.TEXT_OR_ELEMENT: {
                const ok = checkPotentialCorrectSlotUsage(component, comment, initial_data);
                if (!ok) {
                    throw Error(errors.incorrect_slot_usage(component));
                }
                // If one wants to just render variable text,
                // but with no initial_data, just pass an empty string
                if (typeof initial_data === "string" || typeof initial_data === "number") {
                    const text_node = document.createTextNode(initial_data.toString());
                    comment.before(text_node);
                    if (callback) {
                        component[`_${callback.name}`] = initial_data;
                        component.update[callback.name] = registerUpdater((...params) => {
                            const new_data = callback(...params);
                            text_node.data = new_data;
                            component[`_${callback.name}`] = new_data;
                        });
                    }
                }
                else {
                    // If no initial_data for element, pass null or undefined.
                    const slot = comment.parentElement instanceof HTMLSlotElement ? comment.parentElement : null;
                    const range = document.createRange();
                    const elements_set = [];
                    let future_inject;
                    if (slot) {
                        range.setStart(component, component.childNodes.length);
                    }
                    else {
                        range.setStartBefore(comment);
                    }
                    if (initial_data) {
                        const inserted_elements = _insertElements(initial_data, slot, range);
                        elements_set.push(...inserted_elements);
                    }
                    else {
                        future_inject = document.createComment("<future_inject>");
                        range.insertNode(future_inject);
                    }
                    if (callback) {
                        component[`_${callback.name}`] = initial_data;
                        component.update[callback.name] = registerUpdater((...params) => {
                            const new_data = callback(...params);
                            _removeElements(range, elements_set, future_inject);
                            elements_set.length = 0;
                            if (new_data) {
                                const inserted_elements = _insertElements(new_data, slot, range);
                                elements_set.push(...inserted_elements);
                            }
                            component[`_${callback.name}`] = new_data;
                        });
                    }
                }
                node = tree_walker.nextNode();
                comment.remove();
                break;
            }
            default:
                console.warn(errors.unknown_interpolation(type, component));
                node = tree_walker.nextNode();
        }
        target_element?.removeAttribute(`__i${index}`);
    }
    return fragment;
}
/**
 * Since we use a `Range` to remove elements later, return the new children.
 */
function _insertElements(data, slot, range) {
    const fragments = Array.isArray(data) ? data : [data];
    const container = document.createDocumentFragment();
    const children = [];
    if (slot) {
        fragments.forEach(_linkToSlot, slot);
        container.append(...fragments);
        children.push(...container.children);
        range.insertNode(container);
    }
    else {
        container.append(...fragments);
        children.push(...container.children);
        range.insertNode(container);
    }
    return children;
}
/**
 * If elements were priorly injected, the `Range` instance can be updated
 * to remove all old elements in one pass.
 * @see https://calendar.perfplanet.com/2017/mutating-web-content-using-dom-ranges/
 */
function _removeElements(range, elements_set, future_inject) {
    if (elements_set.length) {
        range.setStartBefore(elements_set.at(0));
        range.setEndAfter(elements_set.at(-1));
        range.deleteContents();
    }
    else if (future_inject?.isConnected) {
        range.setStartAfter(future_inject);
        future_inject?.remove();
    }
}
/**
 * Each fragment located in a *<slot>* must be linked for normal behaviour to properly work.
 */
function _linkToSlot(fragment) {
    [...fragment.children].forEach((element) => (element.slot = this.name));
}
/**
 * If attribute is a Classlist:
 * - if data's string is not empty, add all CSS class names
 * - else clear ALL CSS classes - so beware if using in conjunction with `class:=any-class-name:=` togggle
 *
 * If other attribute, do what you want.
 */
function _setAttributeValue(name, data, target) {
    if (name === "class") {
        if (data.length) {
            const classes = data.split(" ");
            classes.forEach((class_name) => target.classList.add(class_name));
        }
        else {
            target.classList.remove(...target.classList);
        }
    }
    else {
        target.setAttribute(name, data);
    }
}
export { renderTemplate };
