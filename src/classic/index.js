/**
 * Shared classic field plumbing (term, user and setting fields), registered as
 * `peroks-meta-fields-columns-classic`. Code that must exist only once per page lives here,
 * so control scripts depend on this script instead of bundling a copy of it.
 * Each piece is exposed on `window.peroksMetaFieldsColumns`, i.e. `window.peroksMetaFieldsColumns.bindings`.
 *
 * Field bindings:
 *
 * A field type that supports bindings marks the root element of its control
 * with `data-field` and `data-bindings`, the keys of the other fields of its
 * binding group (see Utils::get_binding_attributes()). Unbound fields are not
 * marked. This script only announces changes: when the value of a bound field is
 * committed, it fires one `peroks-meta-fields-columns:redraw` event on `document`, with the
 * keys that changed and the current value of every bound field. It redraws
 * nothing itself. Each bound field that could be affected listens to the
 * event, and decides whether and what to redraw, without knowing the other
 * fields' internals, much like a React component re-rendering from props.
 *
 * The form inputs are the state: a field's value is its input named after its
 * key, the marked element itself or an input inside it. Rules for the fields
 * taking part:
 * - Redraws are idempotent: compare before touching the DOM or writing a
 *   value, so a write never triggers itself again.
 * - Related values are written in the same task, e.g. a media item and its
 *   focal point, so they are announced together, like React's batched updates.
 * - A bindable field type marks its control's root element, keeps its value in
 *   an input named after its key, and dispatches `change` when it changes.
 */

const SELECTOR = '[data-bindings]';

// The last announced value of every bound field, keyed by field key.
const values = {};

// The keys of the fields with a change waiting to be announced.
const pending = new Set();

function getRoots() {
	return document.querySelectorAll(SELECTOR);
}

function getInput(root) {
	const selector = `[name="${window.CSS.escape(root.dataset.field)}"]`;
	return root.matches(selector) ? root : root.querySelector(selector);
}

/**
 * Gets the current value of a bound field.
 *
 * @param {HTMLElement} root The marked root element of the field.
 *
 * @return {string} The value of the field's input, or '' without one.
 */
function getValue(root) {
	return getInput(root)?.value ?? '';
}

/**
 * Writes the value of a bound field, if it differs, and dispatches `change`.
 *
 * @param {HTMLElement} root  The marked root element of the field.
 * @param {string}      value The new value.
 */
function setValue(root, value) {
	const input = getInput(root);

	if (input && input.value !== value) {
		input.value = value;
		input.dispatchEvent(new Event('change', { bubbles: true }));
	}
}

/**
 * Gets the field of the given type in the binding group of an element.
 *
 * @param {HTMLElement} element An element inside a bound field control.
 * @param {string}      type    The field type of the group member.
 *
 * @return {HTMLElement|null} The member's marked root element, or null if it isn't on the page.
 */
function getBoundField(element, type) {
	const root = element.closest(SELECTOR);
	const key = root ? JSON.parse(root.dataset.bindings || '{}')[type] : undefined;

	return key ? document.querySelector(`${SELECTOR}[data-field="${window.CSS.escape(key)}"]`) : null;
}

function flush() {
	const changed = [];

	getRoots().forEach((root) => {
		const key = root.dataset.field;
		const value = getValue(root);

		// A field added to the page after load, i.e. by other scripts.
		if (!(key in values) && !pending.has(key)) {
			values[key] = value;
		}

		if (pending.has(key) && values[key] !== value) {
			values[key] = value;
			changed.push(key);
		}
	});

	pending.clear();

	if (changed.length) {
		document.dispatchEvent(
			new CustomEvent('peroks-meta-fields-columns:redraw', { detail: { changed, values: { ...values } } })
		);
	}
}

function announce(keys) {
	if (!pending.size) {
		queueMicrotask(flush);
	}

	keys.forEach((key) => pending.add(key));
}

// eslint-disable-next-line no-undef
jQuery().ready(function ($) {
	getRoots().forEach((root) => {
		values[root.dataset.field] = getValue(root);
	});

	document.addEventListener('change', (event) => {
		const root = event.target.closest?.(SELECTOR);

		if (root && event.target === getInput(root)) {
			announce([root.dataset.field]);
		}
	});

	// WordPress's own "Add new term" reset (wp-admin/js/tags.js) clears the
	// inputs without a `change` event, so re-read every bound field after a
	// successful add-tag request, checked like the color control's.
	$(document).ajaxComplete(function (event, xhr, settings) {
		if (typeof settings.data === 'string' && xhr.responseXML) {
			const isAddTagRequest = new URLSearchParams(settings.data).get('action') === 'add-tag';
			const error = xhr.responseXML.querySelector('wp_error');

			if (isAddTagRequest && !error) {
				announce(Object.keys(values));
			}
		}
	});
});

// For the control scripts depending on this script, i.e. the focal point controls.
window.peroksMetaFieldsColumns = { ...window.peroksMetaFieldsColumns, bindings: { getBoundField, getValue, setValue } };
