/**
 * Shows and hides the password of a password control, like the button on the WordPress login screen.
 *
 * The input's own type is the state: `password` while masked, `text` while shown.
 */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import './index.css';

/**
 * Masks or shows the password of a control, and updates its button to match.
 *
 * @param {HTMLElement} wrapper The control's wrapper.
 * @param {boolean}     show    Whether to show the password.
 */
function setVisible(wrapper, show) {
	const input = wrapper.querySelector('input');
	const button = wrapper.querySelector('.wp-hide-pw');
	const icon = button.querySelector('.dashicons');

	input.type = show ? 'text' : 'password';
	button.setAttribute(
		'aria-label',
		show ? __('Hide password', 'peroks-meta-fields-columns') : __('Show password', 'peroks-meta-fields-columns')
	);
	icon.classList.toggle('dashicons-visibility', !show);
	icon.classList.toggle('dashicons-hidden', show);
}

// eslint-disable-next-line no-undef
jQuery().ready(function ($) {
	document.addEventListener('click', (event) => {
		const wrapper = event.target.closest?.('.password-field-control-wrapper');

		if (wrapper && event.target.closest('.wp-hide-pw')) {
			setVisible(wrapper, wrapper.querySelector('input').type === 'password');
		}
	});

	// WordPress's "Add new term" reset (wp-admin/js/tags.js) clears the input but keeps its type: mask a shown
	// password again after a successful add-tag request, checked like the color control's.
	$(document).ajaxComplete(function (event, xhr, settings) {
		if (typeof settings.data === 'string' && xhr.responseXML) {
			const isAddTagRequest = new URLSearchParams(settings.data).get('action') === 'add-tag';
			const error = xhr.responseXML.querySelector('wp_error');

			if (isAddTagRequest && !error) {
				document
					.querySelectorAll('.password-field-control-wrapper')
					.forEach((wrapper) => setVisible(wrapper, false));
			}
		}
	});
});
