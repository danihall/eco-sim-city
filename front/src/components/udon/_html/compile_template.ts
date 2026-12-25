import type { HintType } from "./constants.js";

import * as C from "./constants.js";

type InterpolationHint = {
  type: HintType;
  name: string;
  index: number;
};

type TargetSelector = `__i${number}="${number}"`;

const REGEX_SPECIAL_ATTR = /[\w|\-|:]+(?=:="$|:=$|:='$)/;
const REGEX_MARK = /\uE000(\d+)\uE001/;

/**
 * inserts a HTML comment where future interpolations will be placed.
 * These comments will be the "needle-in-a-haystack" that we can
 * search for, to be replaced by interpolated values unique for each
 * instance of a given component.
 */
function compileTemplate(chunks: TemplateStringsArray): HTMLTemplateElement {
  const { html, attribute_hints } = _parseHTML(chunks);
  const template = Object.assign(document.createElement("template"), { innerHTML: html });

  _removeUserComments(template.content);
  _insertTextOrElementComments(template.content);
  template.content.prepend(
    ..._convertAttributeHintsIntoComments(attribute_hints, template.content),
  );

  // console.log("COMPILED TEMPLATE:\n", template.innerHTML);
  return template;
}

/**
 * - Inserts markers for text or element.
 * - Inserts attributes (`TargetSelector`) to HTML tags so that they can be querySelector-ed.
 * - Populate an array of hints related to those HTML tags
 * to be injected later in the template.
 *
 * NOTE Claude AI says "this will bug if using `<table>`", to investigate.
 */
function _parseHTML(chunks: TemplateStringsArray) {
  let html = "";
  const attribute_hints: InterpolationHint[] = [];

  chunks.forEach((part, index, array) => {
    const has_loose_quote = part.startsWith('"') || part.startsWith("'");

    if (index === array.length - 1) {
      html += has_loose_quote ? part.slice(1) : part;
      return;
    }

    const special_attribute = REGEX_SPECIAL_ATTR.exec(part);

    // handle special attribute
    if (special_attribute) {
      const hint = _getHintFromSpecialAttribute(part, special_attribute[0], index);
      const selector: TargetSelector = `__i${index}="${index}"`;
      const replacement = part.replace(part.slice(special_attribute.index), selector);

      html += has_loose_quote ? replacement.slice(1) : replacement;
      attribute_hints.push(hint);
      return;
    }

    // if no special attribute this must be a text node or an element
    html += part + _textOrElementMark(index);
  });

  return { html, attribute_hints };
}

/**
 * Depending on the special syntax used, create an object defining
 * the "hint" for the type of interpolation to process in the component.
 * This object will be allocated in an array of these "hints",
 * the *compiler* will then insert them as `Comments` for the *renderer*.
 */
function _getHintFromSpecialAttribute(
  part: string,
  name: string,
  index: number,
): InterpolationHint {
  // class:any-css-class:=${interpolation}
  // for the *renderer*, it will result in a `classList.toggle("any-css-class", interpolation)`
  if (name.startsWith("class:")) {
    return {
      type: C.CLASS_BOOL,
      name: name.slice(6),
      index,
    };
  }
  // :disabled:=${interpolation}
  // for the *renderer*, it will result in a `element.toggleAttribute("disabled", interpolation)`
  if (name.startsWith(":")) {
    return {
      type: C.ATTR_BOOL,
      name: name.slice(1),
      index,
    };
  }
  // any_except_function::=${interpolation}
  // for the *renderer*, it will result in a `component_instance["any_except_function"] = interpolation`
  if (name.endsWith(":")) {
    return {
      type: C.DATA,
      name: name.slice(0, name.length - 1),
      index,
    };
  }

  // any-attribute-name:=${interpolation}
  // for the *renderer*, it will result in a `element.setAttribute("any-attribute-name", interpolation)`
  return {
    type: C.ATTR_STD,
    name: name,
    index,
  };
}

/**
 * Use a unicode character to "mark" `Text` or `Element` interpolations
 * detected in the template's component.
 * @see {@link _parseHTML}
 */
function _textOrElementMark(index: number) {
  return `\uE000${index}\uE001`;
}

/**
 * When compiling the template, we first must remove all of pre-existing comments in the template,
 * or else it messes up with how the *renderer* uses `Comments` to bind interpolations to the DOM.
 */
function _removeUserComments(template_content: DocumentFragment) {
  const comments_walker = document.createTreeWalker(template_content, NodeFilter.SHOW_COMMENT);
  const user_comments: Comment[] = [];

  while (comments_walker.nextNode()) {
    user_comments.push(comments_walker.currentNode as Comment);
  }

  user_comments.forEach((comment) => comment.remove());
}

/**
 * For `Text|Element` interpolations, inject a `Comment` in place of the "mark" inserted before.
 * The *renderer* will be able to target the node directly witout using a querySelector.
 * @see {@link _parseHTML}
 * @see {@link _textOrElementMark}
 */
function _insertTextOrElementComments(template_content: DocumentFragment) {
  const text_walker = document.createTreeWalker(template_content, NodeFilter.SHOW_TEXT);
  const marked_texts: Text[] = [];

  while (text_walker.nextNode()) {
    if (REGEX_MARK.test(text_walker.currentNode.nodeValue!)) {
      marked_texts.push(text_walker.currentNode as Text);
    }
  }

  marked_texts.forEach((text) => {
    const marks = text.data.split(REGEX_MARK);

    text.replaceWith(
      ...marks.flatMap<string | Comment>((mark, index) => {
        if (index % 2 === 0) {
          return mark ? [mark] : [];
        }
        return [document.createComment(`${C.TEXT_OR_ELEMENT}::${mark}`)];
      }),
    );
  });
}

/**
 * Take the `attribute_hints` constructed before and transform all items into `Comment` nodes
 * so that they can be injected on the component's template.
 */
function _convertAttributeHintsIntoComments(
  attribute_hints: InterpolationHint[],
  template_content: DocumentFragment,
) {
  return attribute_hints
    .filter((hint) => template_content.querySelector(`[__i${hint.index}]`))
    .map(({ type, name, index }) => document.createComment(`${type}:${name}:${index}`));
}

export type { InterpolationHint, TargetSelector };
export { compileTemplate };
