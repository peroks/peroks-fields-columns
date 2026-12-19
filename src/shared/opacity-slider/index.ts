/**
 * Framework-agnostic opacity slider: a label, a range input and the percent. It only reports the opacity, from 0 to 1, it
 * knows nothing about what is made translucent.
 */

/**
 * Internal dependencies
 */
import './index.css';

export type OpacitySlider = {
	/** The element to add to the DOM. */
	element: HTMLLabelElement;
	/** Displays an opacity from 0 to 1, without calling the change callback. */
	setOpacity: (opacity: number) => void;
	setDisabled: (disabled: boolean) => void;
};

/**
 * Creates an opacity slider with its label. The callback gets the opacity when the slider is moved.
 */
export function createOpacitySlider(label: string, onChange: (opacity: number) => void): OpacitySlider {
	const slider = document.createElement('input');
	slider.type = 'range';
	slider.min = '0';
	slider.max = '100';

	const output = document.createElement('output');
	const element = document.createElement('label');
	element.className = 'peroks-meta-fields-columns-opacity-slider';
	element.append(label, slider, output);

	const setOpacity: OpacitySlider['setOpacity'] = (opacity) => {
		slider.value = String(Math.round(opacity * 100));
		output.textContent = `${slider.value}%`;
		// A range input announces a bare number: add the percent sign.
		slider.setAttribute('aria-valuetext', output.textContent);
	};

	const setDisabled: OpacitySlider['setDisabled'] = (disabled) => {
		slider.disabled = disabled;
	};

	slider.addEventListener('input', () => {
		setOpacity(Number(slider.value) / 100);
		onChange(Number(slider.value) / 100);
	});

	return { element, setOpacity, setDisabled };
}
