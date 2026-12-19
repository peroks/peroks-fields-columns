/**
 * Color picker.
 *
 * With `data-enable-alpha` on the input (the `enableAlpha` attribute of the field), an opacity slider is added to the
 * picker, since the color picker of WordPress (Iris) has no alpha channel. The value of the input is the only state: a
 * #rrggbb color, and below full opacity a #rrggbbaa one, like the block editor's color field.
 */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import './index.css';
import { joinColor, splitColor } from '../../shared/color-value';
import { createOpacitySlider } from '../../shared/opacity-slider';

function initAlphaPicker($, input) {
	let opacity = splitColor(input.value).opacity;

	const slider = createOpacitySlider(__('Opacity', 'peroks-meta-fields-columns'), (value) => {
		opacity = value;
		write(splitColor(input.value).base);
	});

	// Draws the slider and the swatch from the value of the input, which is the state.
	const draw = () => {
		const { base } = splitColor(input.value);
		const swatch = input.closest('.wp-picker-container').querySelector('.wp-color-result');

		slider.setDisabled(!base);
		slider.setOpacity(opacity);
		swatch.style.setProperty('--peroks-meta-fields-columns-color', input.value);
		swatch.classList.toggle('peroks-meta-fields-columns-translucent', Boolean(base) && opacity < 1);
	};

	const write = (base) => {
		input.value = joinColor(base, opacity);
		draw();
	};

	$(input).wpColorPicker({
		// Iris updates the input after this callback and sets it to #rrggbb, so keep the opacity in the next task. Not
		// while the author types: Iris reports a valid #rrggbb in the middle of typing a #rrggbbaa.
		change: (event, ui) => {
			if (input !== input.ownerDocument.activeElement) {
				setTimeout(() => write(ui.color.toString()), 0);
			}
		},
		clear: () => {
			opacity = 1;
			draw();
		},
	});

	input.closest('.wp-picker-container').querySelector('.wp-picker-holder').append(slider.element);

	// Iris ignores a #rrggbbaa value: show its base color in the picker, so the next change in the picker starts from it.
	// Iris sets the input to the base after it has reported the color, so the value is put back in the next task.
	const showInIris = () => {
		const value = input.value;

		// #rrggbbaa and #rgba, since Iris doesn't read an alpha channel or a four-digit color.
		if (value.length === 9 || value.length === 5) {
			$(input).iris('color', splitColor(value).base);
			setTimeout(() => {
				input.value = value;
				draw();
			}, 0);
		}
	};

	// Typing, the Default button and the "Add new term" reset below, through jQuery since it triggers its own `change`.
	$(input).on('input change', () => {
		opacity = splitColor(input.value).opacity;
		draw();
		showInIris();
	});

	showInIris();
	draw();
}

// eslint-disable-next-line no-undef
jQuery().ready(function ($) {
	// The color picker (wp-color-picker) is a dependency of this script.
	$('input.color-field-control').each(function () {
		if (this.dataset.enableAlpha) {
			initAlphaPicker($, this);
		} else {
			$(this).wpColorPicker();
		}
	});

	// WordPress's "Add new term" reset (wp-admin/js/tags.js) only clears visible inputs, and the color picker hides
	// this one: clear it like the picker's "Clear" button, after a successful add-tag request. Like tags.js, check the
	// response for a <wp_error>, directly, as wpAjax.parseAjaxResponse() would repeat its notice and announcement.
	$(document).ajaxComplete(function (event, xhr, settings) {
		if (typeof settings.data === 'string' && xhr.responseXML) {
			const isAddTagRequest = new URLSearchParams(settings.data).get('action') === 'add-tag';
			const error = xhr.responseXML.querySelector('wp_error');

			if (isAddTagRequest && !error) {
				$('input.color-field-control[data-context="add_term"]').val('').trigger('change');
			}
		}
	});
});
