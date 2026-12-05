/**
 * Post picker field control.
 *
 * A search box for the title of the selected post, and a hidden input with its ID, like the block editor's post picker.
 * Searches the posts of the control's `data-post-type` through the REST API as the author types. The text and the ID
 * never disagree: an emptied box clears the ID, any other text is reset to the title of the selected post.
 */

/**
 * WordPress dependencies
 */
import apiFetch from '@wordpress/api-fetch';
import { decodeEntities } from '@wordpress/html-entities';

/**
 * Internal dependencies
 */
import './index.css';
import { createCombobox } from '../../shared/combobox';

function initControl($, root) {
	const input = root.querySelector('input[type="text"]');
	const idInput = root.querySelector('input[type="hidden"]');
	let title = input.value;

	const update = (id, text) => {
		idInput.value = String(id);
		title = text;
		input.value = text;
	};

	createCombobox(input, {
		search: (query, signal) => {
			const params = new URLSearchParams({
				type: 'post',
				subtype: root.dataset.postType,
				search: query,
				per_page: 20,
			});
			return apiFetch({ path: `/wp/v2/search?${params}`, signal });
		},
		getLabel: (result) => decodeEntities(result.title),
		onSelect: (result) => update(result.id, decodeEntities(result.title)),
	});

	input.addEventListener('blur', () => {
		if (input.value === '') {
			update(0, '');
		} else {
			input.value = title;
		}
	});

	// WordPress's "Add new term" reset (wp-admin/js/tags.js) only clears visible inputs, which leaves the hidden one:
	// clear it after a successful add-tag request, checked like the color control's.
	if (root.dataset.context === 'add_term') {
		$(document).ajaxComplete(function (event, xhr, settings) {
			if (typeof settings.data === 'string' && xhr.responseXML) {
				const isAddTagRequest = new URLSearchParams(settings.data).get('action') === 'add-tag';
				const error = xhr.responseXML.querySelector('wp_error');

				if (isAddTagRequest && !error) {
					update(0, '');
				}
			}
		});
	}
}

// eslint-disable-next-line no-undef
jQuery().ready(function ($) {
	document.querySelectorAll('.post-picker-field-control-wrapper').forEach((root) => initControl($, root));
});
