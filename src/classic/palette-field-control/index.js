/**
 * Color and gradient palette field control.
 *
 * Draws the presets of the theme, from the control's `data-presets`, like core's color palette and gradient picker in
 * the block editor: the same markup, so the same stylesheet (wp-components) styles it, without React. The slug of the
 * picked preset is the value of the hidden input. Like core, clicking the picked preset clears it, and a Clear button
 * does too.
 */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import './index.css';

const SVG_NS = 'http://www.w3.org/2000/svg';
const PICKER = 'components-circular-option-picker';

function createElement(tag, attributes = {}, children = []) {
	const element = document.createElement(tag);

	for (const [name, value] of Object.entries(attributes)) {
		element.setAttribute(name, value);
	}

	element.append(...children);
	return element;
}

/**
 * Creates the check icon of the picked preset, black or white for the contrast with its color like core's, black on a gradient.
 *
 * @param {HTMLElement} button     The preset's button.
 * @param {boolean}     isGradient If the preset is a gradient.
 *
 * @return {SVGElement} The icon.
 */
function createCheck(button, isGradient) {
	const svg = document.createElementNS(SVG_NS, 'svg');
	const path = document.createElementNS(SVG_NS, 'path');
	let fill = '#000';

	if (!isGradient) {
		// The relative luminance of the computed color, white on the dark half and black on the light half.
		const channels = window
			.getComputedStyle(button)
			.backgroundColor.match(/[\d.]+/g)
			.slice(0, 3);
		const [r, g, b] = channels.map((channel) => {
			const value = channel / 255;
			return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
		});
		const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
		fill = 1.05 / (luminance + 0.05) > (luminance + 0.05) / 0.05 ? '#fff' : '#000';
	}

	path.setAttribute('d', 'M16.5 7.5 10 13.9l-2.5-2.4-1 1 3.5 3.6 7.5-7.6z');
	svg.setAttribute('viewBox', '0 0 24 24');
	svg.setAttribute('width', '24');
	svg.setAttribute('height', '24');
	svg.setAttribute('fill', fill);
	svg.setAttribute('aria-hidden', 'true');
	svg.setAttribute('focusable', 'false');
	svg.append(path);
	return svg;
}

function initControl($, root) {
	const input = root.querySelector('input[type="hidden"]');
	const isGradient = root.dataset.kind === 'gradient';
	const groups = JSON.parse(root.dataset.presets);
	const options = [];
	const clearButton = createElement('button', { type: 'button', class: `button ${PICKER}__clear` }, [
		__('Clear', 'peroks-meta-fields-columns'),
	]);

	// The preset with the slug of the input, none for an unknown slug, which is kept until another one is picked.
	const getPicked = () => options.find((option) => option.preset.slug === input.value);

	const draw = () => {
		const picked = getPicked();
		const tabbable = picked ?? options[0];

		options.forEach((option) => {
			const isPicked = option === picked;

			option.button.setAttribute('aria-selected', String(isPicked));
			option.button.tabIndex = option === tabbable ? 0 : -1;
			option.wrapper.querySelector('svg')?.remove();

			if (isPicked) {
				option.wrapper.append(createCheck(option.button, isGradient));
			}
		});

		clearButton.disabled = !picked;
	};

	const pick = (slug) => {
		input.value = slug;
		input.dispatchEvent(new Event('change', { bubbles: true }));
		draw();
	};

	// A flat list when there is a single group without a name, like core's.
	const createGroup = ({ name, presets }, index) => {
		const buttons = presets.map((preset) => {
			const button = createElement('button', {
				type: 'button',
				role: 'option',
				'aria-label': preset.name,
				title: preset.name,
				class: `components-button ${PICKER}__option is-next-40px-default-size`,
			});

			if (isGradient) {
				button.style.color = 'rgba(0, 0, 0, 0)';
				button.style.background = preset.value;
			} else {
				button.style.backgroundColor = preset.value;
				button.style.color = preset.value;
			}

			const wrapper = createElement('div', { class: `${PICKER}__option-wrapper` }, [button]);
			options.push({ preset, button, wrapper });
			button.addEventListener('click', () => pick(input.value === preset.slug ? '' : preset.slug));
			return wrapper;
		});

		const headingId = `${root.id}__group-${index}`;
		const list = createElement(
			'div',
			{
				class: `${PICKER}__option-group ${PICKER}__swatches`,
				...(name && { role: 'group', 'aria-labelledby': headingId }),
			},
			buttons
		);

		if (!name) {
			return list;
		}

		const heading = createElement('h3', { id: headingId, class: 'peroks-meta-fields-columns-palette__heading' }, [
			name,
		]);
		return createElement('div', { class: 'peroks-meta-fields-columns-palette__group' }, [heading, list]);
	};

	const swatches = createElement('div', { class: `${PICKER}__swatches` }, [
		createElement('div', { class: 'peroks-meta-fields-columns-palette__groups' }, groups.map(createGroup)),
	]);
	const picker = createElement('div', { class: `${PICKER} peroks-meta-fields-columns-palette` }, [
		createElement(
			'div',
			{
				role: 'listbox',
				// An `aria-label` attribute of the field names the palette, else the label of the field.
				'aria-label': root.getAttribute('aria-label') || root.dataset.label || '',
				// The description of the field belongs to the element that gets the focus, not to the wrapper.
				...(root.getAttribute('aria-describedby') && {
					'aria-describedby': root.getAttribute('aria-describedby'),
				}),
			},
			[swatches]
		),
	]);

	clearButton.addEventListener('click', () => pick(''));
	picker.append(createElement('div', { class: `${PICKER}__custom-clear-wrapper` }, [clearButton]));

	// The arrow keys move through the presets of all groups, Home and End to the first and the last.
	picker.addEventListener('keydown', (event) => {
		const buttons = options.map((option) => option.button);
		const index = buttons.indexOf(root.ownerDocument.activeElement);
		const isRtl = window.getComputedStyle(root).direction === 'rtl';
		const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: isRtl ? -1 : 1, ArrowLeft: isRtl ? 1 : -1 }[event.key];
		let target = null;

		if (index > -1 && step) {
			target = buttons[(index + step + buttons.length) % buttons.length];
		} else if (index > -1 && event.key === 'Home') {
			target = buttons[0];
		} else if (index > -1 && event.key === 'End') {
			target = buttons[buttons.length - 1];
		}

		if (target) {
			event.preventDefault();
			buttons.forEach((button) => (button.tabIndex = button === target ? 0 : -1));
			target.focus();
		}
	});

	root.append(picker);
	draw();

	// WordPress's "Add new term" reset (wp-admin/js/tags.js) only clears visible inputs, which leaves the hidden one:
	// clear it after a successful add-tag request, checked like the color control's.
	if (root.dataset.context === 'add_term') {
		$(document).ajaxComplete(function (event, xhr, settings) {
			if (typeof settings.data === 'string' && xhr.responseXML) {
				const isAddTagRequest = new URLSearchParams(settings.data).get('action') === 'add-tag';
				const error = xhr.responseXML.querySelector('wp_error');

				if (isAddTagRequest && !error) {
					pick('');
				}
			}
		});
	}
}

// eslint-disable-next-line no-undef
jQuery().ready(function ($) {
	document
		.querySelectorAll('.color-palette-field-control, .gradient-palette-field-control')
		.forEach((root) => initControl($, root));
});
