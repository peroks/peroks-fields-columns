/**
 * Media field control.
 *
 * Selects an image and/or video in the WordPress media library, stores its ID in the hidden input and displays it
 * with the shared media viewer. The control's `data-url` is the URL of the selected media, kept up to date for a
 * bound focal point control, which displays the same media (see the bindings in ../index.js). A bound control
 * doesn't render a viewer, since the focal point control displays the media.
 *
 * A control with a `string` meta type can also take an external image or video URL, see url-input.js.
 */

/**
 * Internal dependencies
 */
import './index.css';
import { getBasicMedia, pickMediaSize } from '../../shared/media-basic';
import { createMediaViewer } from '../../shared/media-viewer';
import { initUrlInput } from './url-input';

function initControl(root, $) {
	const input = root.querySelector('input[type="hidden"]');
	const select = root.querySelector('button.select-media');
	const remove = root.querySelector('button.remove-media');
	const filename = root.querySelector('.media-field-control__filename');
	const viewerContainer = root.querySelector('.media-field-control__viewer');
	const viewer = viewerContainer ? createMediaViewer(viewerContainer) : null;
	// An empty attribute isn't rendered, so the data attributes of an empty control are missing.
	const empty = root.dataset.empty ?? '';
	const size = root.dataset.size;

	// The accepted MIME types, i.e. `image/*,video/mp4`, as the media types the media library
	// understands, i.e. `image` and `video/mp4`.
	const allowedTypes = root.dataset.accept
		.split(',')
		.map((accepted) => accepted.trim())
		.map((accepted) => (accepted.endsWith('/*') ? accepted.slice(0, -2) : accepted))
		.filter(Boolean);

	// A dedicated media library frame for this control, so selecting media for one field
	// can never fire another field's stale 'select' listener.
	const frame = window.wp.media({ multiple: false, library: { type: allowedTypes } });

	// A URL is the stored value of an external media instead of an attachment ID.
	const urlInput = initUrlInput(root, allowedTypes, (url, name) => update(url, url, name));

	// Displays the media and writes its value, an attachment ID or an external URL, with `change` for the bindings.
	// An empty url is no media.
	const update = (id, url, name) => {
		urlInput?.close();
		root.dataset.url = url;
		filename.textContent = name;
		filename.title = name;
		viewer?.setMedia(url ? getBasicMedia({ url }) : undefined);
		select.textContent = url ? select.dataset.replace : select.dataset.select;
		urlInput?.setMedia(url);
		remove.hidden = !url;

		if (input.value !== id) {
			input.value = id;
			input.dispatchEvent(new Event('change', { bubbles: true }));
		}
	};

	const handleSelect = () => {
		const attachment = frame.state().get('selection').first().toJSON();

		select.blur();
		update(String(attachment.id), pickMediaSize(attachment, size).url, attachment.filename);
	};

	// Remove any listener left over from a previous open that was closed without selecting
	// media: `.once()` alone only self-removes after firing.
	select.addEventListener('click', () => frame.off('select', handleSelect).open().once('select', handleSelect));
	remove.addEventListener('click', () => update(empty, '', ''));

	update(input.value, root.dataset.url ?? '', filename.textContent);

	// WordPress's "Add new term" reset (wp-admin/js/tags.js) only clears visible inputs, and the media ID is in a
	// hidden one: clear it like "Remove", after a successful add-tag request, checked like the color control's.
	if (root.dataset.context === 'add_term') {
		$(document).ajaxComplete(function (event, xhr, settings) {
			if (typeof settings.data === 'string' && xhr.responseXML) {
				const isAddTagRequest = new URLSearchParams(settings.data).get('action') === 'add-tag';
				const error = xhr.responseXML.querySelector('wp_error');

				if (isAddTagRequest && !error) {
					update(empty, '', '');
				}
			}
		});
	}
}

// eslint-disable-next-line no-undef
jQuery().ready(function ($) {
	document.querySelectorAll('.media-field-control').forEach((root) => initControl(root, $));
});
