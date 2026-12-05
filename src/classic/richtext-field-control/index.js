/**
 * Richtext field control.
 *
 * Enhances a plain textarea into a classic editor (TinyMCE + Quicktags) using
 * wp.editor.initialize(), the core API for creating a classic editor outside post.php
 * (used for widgets, repeatable fields, etc. since WP 4.8).
 */

/**
 * WordPress dependencies
 */
import domReady from '@wordpress/dom-ready';

// Render::richtext_enqueue() loads the classic editor (wp_enqueue_editor()) with this script.
domReady(() => {
	document.querySelectorAll('textarea.richtext-field-control').forEach((textarea) => {
		// The term "Add new term" fallback never enhances (see Render::richtext_control()).
		if (textarea.dataset.context === 'add_term') {
			return;
		}

		// window.tinymce is undefined when the user disabled the visual editor — pass
		// `false` so wp.editor.initialize() falls through to Quicktags only, instead of
		// throwing when it tries to build the Visual/Code tabs.
		//
		// Default to '' rather than leaving these undefined: PHP always resolves a final
		// toolbar/plugin list (falling back to the teeny_mce_buttons/teeny_mce_plugins
		// filtered default), so a missing data-toolbar/data-plugins attribute only happens
		// when that resolved list is empty — jQuery's $.extend() skips `undefined` values,
		// which would silently let WordPress's full default toolbar bleed through instead
		// of honoring the site's (intentionally empty) customization.
		const tinymce = window.tinymce
			? {
					toolbar1: textarea.dataset.toolbar ?? '',
					plugins: textarea.dataset.plugins ?? '',
				}
			: false;

		window.wp.editor.initialize(textarea.id, {
			tinymce,
			quicktags: true,
			mediaButtons: true,
		});
	});
});
