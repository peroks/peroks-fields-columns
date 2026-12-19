/**
 * Focal point field control.
 *
 * Picks the focal point of the media of the bound media field: a marker over the media that is dragged or
 * clicked, and Left and Top percent inputs. The point is the value of the hidden input, an "x,y" string of
 * fractions from 0 to 1, like the focal point of the block editor.
 *
 * Bound to a media field (see the bindings in ../index.js), the control displays the media at the bound control's
 * `data-url`, and resets the point to the center when the media changes. Until there is media, or when the media
 * isn't an image or a video, only a hint is displayed.
 */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import './index.css';
import { CENTER, parseFocalpoint } from '../../shared/focalpoint-value';
import { getBasicMedia } from '../../shared/media-basic';
import { createMediaViewer } from '../../shared/media-viewer';

// Set by the shared classic plumbing (peroks-meta-fields-columns-classic), a dependency of this script.
const { getBoundField, getValue, setValue } = window.peroksMetaFieldsColumns.bindings;

const CENTER_VALUE = `${CENTER.x},${CENTER.y}`;

function createInput(label, onChange) {
	const input = document.createElement('input');
	input.type = 'number';
	input.min = '0';
	input.max = '100';
	input.className = 'small-text';
	input.addEventListener('change', () => onChange(Number(input.value) / 100));

	const text = document.createElement('label');
	text.append(label, ' ', input, ' %');

	return { input, label: text };
}

function initControl(root) {
	const mediaRoot = getBoundField(root, 'media');

	// Without a bound media field there is no media, and the hint stays.
	if (!mediaRoot) {
		return;
	}

	const hint = root.querySelector('.focalpoint-field-control__hint');
	const picker = root.querySelector('.focalpoint-field-control__picker');

	const stage = document.createElement('div');
	stage.className = 'focalpoint-field-control__stage';

	const viewerContainer = document.createElement('div');
	const viewer = createMediaViewer(viewerContainer);

	const marker = document.createElement('span');
	marker.className = 'focalpoint-field-control__marker';

	stage.append(viewerContainer, marker);

	const commit = (x, y) => {
		const point = parseFocalpoint(`${x},${y}`);
		setValue(root, `${point.x},${point.y}`);
		drawPoint();
	};

	const left = createInput(__('Left', 'peroks-meta-fields-columns'), (x) => commit(x, readPoint().y));
	const top = createInput(__('Top', 'peroks-meta-fields-columns'), (y) => commit(readPoint().x, y));
	const inputs = document.createElement('div');
	inputs.className = 'focalpoint-field-control__inputs';
	inputs.append(left.label, top.label);

	picker.append(stage, inputs);

	function readPoint() {
		return parseFocalpoint(getValue(root)) ?? CENTER;
	}

	function drawPoint() {
		const point = readPoint();

		// The marker is positioned from the left and top edge of the media, in right-to-left too,
		// since the point is a fraction of the media's width and height.
		marker.style.left = `${point.x * 100}%`;
		marker.style.top = `${point.y * 100}%`;
		left.input.value = String(Math.round(point.x * 100));
		top.input.value = String(Math.round(point.y * 100));
	}

	function drawMedia() {
		const media = getBasicMedia({ url: mediaRoot.dataset.url });
		const pickable = Boolean(media.url) && (!media.type || ['image', 'video'].includes(media.type));

		hint.hidden = pickable;
		picker.hidden = !pickable;
		viewer.setMedia(pickable ? media : undefined);
	}

	function pointFromEvent(event) {
		const box = stage.getBoundingClientRect();
		commit((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
	}

	stage.addEventListener('pointerdown', (event) => {
		event.preventDefault();
		stage.setPointerCapture(event.pointerId);
		pointFromEvent(event);
	});

	stage.addEventListener('pointermove', (event) => {
		if (stage.hasPointerCapture(event.pointerId)) {
			pointFromEvent(event);
		}
	});

	document.addEventListener('peroks-meta-fields-columns:redraw', (event) => {
		const { changed } = event.detail;

		// A point only makes sense for the media it was set for.
		if (changed.includes(mediaRoot.dataset.field)) {
			setValue(root, CENTER_VALUE);
			drawMedia();
		}

		if (changed.includes(root.dataset.field)) {
			drawPoint();
		}
	});

	drawMedia();
	drawPoint();
}

// eslint-disable-next-line no-undef
jQuery().ready(function () {
	document.querySelectorAll('.focalpoint-field-control').forEach(initControl);
});
