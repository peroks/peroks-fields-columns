/**
 * The "Insert from URL" input of the media field control, for a `string` meta type: an external image or video URL is
 * stored instead of an attachment ID, like in the block editor. The button displays the input, and Apply, or Enter in
 * the input, stores the URL, unless its type isn't one the field accepts.
 */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { getBasicMedia, getFileName, isAcceptedType } from '../../shared/media-basic';

/**
 * Initializes the URL input of a media control.
 *
 * @param {HTMLElement}                         root         The root element of the media control.
 * @param {string[]}                            allowedTypes The media types the field accepts, i.e. `image` and `video/mp4`.
 * @param {(url: string, name: string) => void} onApply      Called with an accepted URL and its file name.
 *
 * @return {{close: () => void, setMedia: (url: string) => void}|null} Null if the control can't take a URL.
 */
export function initUrlInput(root, allowedTypes, onApply) {
	const button = root.querySelector('button.url-media');

	if (!button) {
		return null;
	}

	const stored = root.querySelector('input[type="hidden"]');
	const row = root.querySelector('.media-field-control__url');
	const input = row.querySelector('input');
	const error = row.querySelector('.media-field-control__error');

	const setOpen = (open) => {
		row.hidden = !open;
		button.setAttribute('aria-expanded', String(open));
	};

	// Clears the input too: an invalid value in a hidden input would block the submit of the form.
	const close = () => {
		setOpen(false);
		input.value = '';
		error.textContent = '';
	};

	const apply = () => {
		const url = input.value.trim();

		// A type=url input is invalid without an absolute URL, and displays its own message.
		if (!url || !input.reportValidity()) {
			return;
		}

		if (!isAcceptedType(getBasicMedia({ url }), allowedTypes)) {
			error.textContent = __('The URL is not an accepted media type.', 'peroks-meta-fields-columns');
			return;
		}

		onApply(url, getFileName(url));
		button.focus();
	};

	// The input has the stored value of an external media, and is empty for an attachment ID, which is a number.
	button.addEventListener('click', () => {
		if (row.hidden) {
			setOpen(true);
			input.value = Number.isNaN(Number(stored.value)) ? stored.value : '';
			input.focus();
		} else {
			close();
		}
	});

	input.addEventListener('input', () => {
		error.textContent = '';
	});

	row.querySelector('button.apply-url').addEventListener('click', apply);

	// Enter would submit the whole form.
	input.addEventListener('keydown', (event) => {
		if (event.key === 'Enter') {
			event.preventDefault();
			apply();
		}

		if (event.key === 'Escape') {
			event.preventDefault();
			close();
			button.focus();
		}
	});

	return {
		close,
		// The button replaces the media, or inserts the first one.
		setMedia: (url) => {
			button.textContent = url ? button.dataset.replace : button.dataset.insert;
		},
	};
}
