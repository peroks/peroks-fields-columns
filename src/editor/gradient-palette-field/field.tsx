/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import { BaseControl, GradientPicker, useBaseControlProps } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import type { GradientPreset } from '../presets';
import { usePresets } from '../presets';

export default function Field(props: FieldProps): Element {
	const { baseProps, metaArgs } = props;
	const { controlProps, baseControlProps } = useBaseControlProps(baseProps);
	const { origins, flat, value, onChange } = usePresets<GradientPreset>(props, 'gradient');
	const gradients = flat ?? origins.map(({ name, presets }) => ({ name, gradients: presets }));
	const label = typeof baseProps.label === 'string' ? baseProps.label : metaArgs.label;
	// An `aria-label` attribute of the field names the palette, else the label of the field.
	const attributeLabel = metaArgs.field.attributes?.['aria-label'];
	const ariaLabel = typeof attributeLabel === 'string' ? attributeLabel : label;

	return (
		<BaseControl {...baseControlProps} __nextHasNoMarginBottom>
			<GradientPicker
				{...controlProps}
				aria-label={ariaLabel}
				gradients={gradients}
				value={value}
				onChange={onChange}
				headingLevel={3}
				disableCustomGradients
			/>
		</BaseControl>
	);
}
