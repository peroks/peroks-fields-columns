/**
 * A suggestion list for an existing input or textarea: the results of a search the caller provides, i.e. posts.
 *
 * Only adds the suggestion list and its keyboard handling, and never owns the
 * value: a selection is reported through onSelect(), and the caller decides
 * what to write where. So it enhances the caller's own
 * input, a PHP-rendered classic admin input and a React-controlled one alike.
 * Modeled on WordPress core's wp-admin/js/tags-suggest.js for keyboard/ARIA
 * behavior.
 *
 * The suggestion list brings its own style (combobox.css), bundled into
 * the style of every script importing this module. The caller only positions it:
 * the list is absolutely positioned below the element, inside its nearest
 * positioned ancestor.
 */

/**
 * Internal dependencies
 */
import { randomSuffix } from './random-suffix';
import './combobox.css';

const DEBOUNCE_MS = 300;

export type ComboboxOptions<T> = {
	/** Searches for a query, and rejects with an AbortError when the signal is aborted. */
	search: (query: string, signal: AbortSignal) => Promise<T[]>;
	/** The text of a result in the list. */
	getLabel: (result: T) => string;
	/** Called with the result the user selected. */
	onSelect: (result: T) => void;
	/** The shortest query that is searched. Default 1. */
	minLength?: number;
	/** Turns the value of the element into the query. Default: trimmed. */
	normalizeQuery?: (value: string) => string;
	/** The ID of the suggestion list. Defaults to the element's ID, `-suggestions` and a random suffix. */
	listId?: string;
};

export type Combobox = {
	/** Closes the suggestion list and cancels a search still waiting for its results. */
	close: () => void;
	destroy: () => void;
};

export function createCombobox<T>(
	element: HTMLInputElement | HTMLTextAreaElement,
	options: ComboboxOptions<T>
): Combobox {
	const { search: runSearch, getLabel, onSelect, minLength = 1, normalizeQuery = (value) => value.trim() } = options;
	// Derived from the element's own ID, unique per field, with a random suffix so it can't match another field's ID.
	const listId = options.listId ?? `${element.id}-suggestions-${randomSuffix()}`;

	// A textarea keeps its implicit textbox role, which supports neither the
	// combobox role nor aria-expanded, but does support the other attributes.
	const isCombobox = element instanceof HTMLInputElement;

	element.setAttribute('autocomplete', 'off');
	element.setAttribute('aria-autocomplete', 'list');
	element.setAttribute('aria-controls', listId);

	if (isCombobox) {
		element.setAttribute('role', 'combobox');
		element.setAttribute('aria-expanded', 'false');
	}

	const list = document.createElement('ul');
	list.id = listId;
	list.className = 'peroks-meta-fields-columns-suggestions';
	list.setAttribute('role', 'listbox');
	list.hidden = true;

	element.after(list);

	let debounceTimer: ReturnType<typeof setTimeout> | undefined;
	let abortController: AbortController | undefined;
	let results: T[] = [];
	let activeIndex = -1;

	function setExpanded(expanded: boolean): void {
		if (isCombobox) {
			element.setAttribute('aria-expanded', expanded ? 'true' : 'false');
		}
	}

	function closeList(): void {
		list.hidden = true;
		list.replaceChildren();
		setExpanded(false);
		element.removeAttribute('aria-activedescendant');
		activeIndex = -1;
	}

	function renderList(): void {
		list.replaceChildren(
			...results.map((result, index) => {
				const item = document.createElement('li');
				item.id = `${listId}-option-${index}`;
				item.textContent = getLabel(result);
				item.setAttribute('role', 'option');
				item.tabIndex = -1;

				if (index === activeIndex) {
					item.setAttribute('aria-selected', 'true');
				}

				// mousedown, not click: fires before the element's blur handler closes the list.
				item.addEventListener('mousedown', (event) => {
					event.preventDefault();
					select(result);
				});

				return item;
			})
		);

		// Aligned with the element itself, which can be narrower than the positioned
		// container the list is placed in, i.e. a textarea with a width set by admin CSS.
		list.style.top = `${element.offsetTop + element.offsetHeight}px`;
		list.style.left = `${element.offsetLeft}px`;
		list.style.width = `${element.offsetWidth}px`;

		list.hidden = results.length === 0;
		setExpanded(results.length > 0);

		if (activeIndex >= 0) {
			element.setAttribute('aria-activedescendant', `${listId}-option-${activeIndex}`);
		} else {
			element.removeAttribute('aria-activedescendant');
		}

		// The focus stays on the element, so scroll the active option into view in a list taller than its maximum height.
		list.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
	}

	// Also cancels a search still waiting for its results, so they don't open the list afterward.
	function close(): void {
		clearTimeout(debounceTimer);
		abortController?.abort();
		closeList();
	}

	function select(result: T): void {
		close();
		onSelect(result);
	}

	async function search(query: string): Promise<void> {
		abortController?.abort();
		abortController = new AbortController();

		try {
			results = await runSearch(query, abortController.signal);
			activeIndex = -1;
			renderList();
		} catch (error) {
			if ((error as Error).name !== 'AbortError') {
				results = [];
				renderList();
			}
		}
	}

	function handleInput(): void {
		clearTimeout(debounceTimer);
		// Close out the previous query's results immediately, not just once the
		// new search resolves — otherwise they (and activeIndex) stay selectable
		// via Enter for the whole debounce window, even though they no longer
		// match what's currently typed.
		abortController?.abort();
		closeList();

		const query = normalizeQuery(element.value);

		if (query.length < minLength) {
			return;
		}

		debounceTimer = setTimeout(() => void search(query), DEBOUNCE_MS);
	}

	// Typed as Event: addEventListener() on an input/textarea union doesn't resolve the keydown overload.
	function handleKeydown(event: Event): void {
		const { isComposing, key } = event as KeyboardEvent;

		// The keys of an input method (i.e. Japanese) choose among its own candidates, not among the suggestions.
		if (isComposing) {
			return;
		}

		if (key === 'Enter') {
			const active = activeIndex >= 0 ? results[activeIndex] : undefined;

			// An input never submits the form on Enter, whether or not a
			// suggestion is highlighted — without this, Enter pressed before
			// results arrive would fall through to the browser default and
			// submit the surrounding form. In a textarea, Enter only selects a
			// highlighted suggestion and otherwise inserts a new line.
			if (isCombobox || active) {
				event.preventDefault();
			}

			if (active) {
				select(active);
			}

			return;
		}

		if (key === 'Escape') {
			close();
			return;
		}

		if (list.hidden) {
			return;
		}

		if (key === 'ArrowDown') {
			event.preventDefault();
			activeIndex = Math.min(activeIndex + 1, results.length - 1);
			renderList();
		} else if (key === 'ArrowUp') {
			event.preventDefault();
			activeIndex = Math.max(activeIndex - 1, 0);
			renderList();
		}
	}

	// Let a mousedown-triggered selection above run first. Also cancels a search still waiting for its
	// results, so they don't open the list after the focus has moved on.
	function handleBlur(): void {
		setTimeout(close, 0);
	}

	element.addEventListener('input', handleInput);
	element.addEventListener('keydown', handleKeydown);
	element.addEventListener('blur', handleBlur);

	return {
		close,
		destroy(): void {
			close();
			element.removeEventListener('input', handleInput);
			element.removeEventListener('keydown', handleKeydown);
			element.removeEventListener('blur', handleBlur);
			element.removeAttribute('role');
			element.removeAttribute('aria-expanded');
			element.removeAttribute('aria-autocomplete');
			element.removeAttribute('aria-controls');
			element.removeAttribute('aria-activedescendant');
			list.remove();
		},
	};
}
