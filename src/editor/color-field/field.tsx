/**
 * External dependencies
 */
import type { ComponentProps } from 'react';

/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import { BaseControl, ColorPicker, useBaseControlProps } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import { Convert } from '../convert';

// ColorPicker is exported through a legacy adapter, so its props are a union of the current and the deprecated shape:
// keep the current one.
type ColorPickerProps = Extract<ComponentProps<typeof ColorPicker>, { enableAlpha?: boolean }>;

export default function Field(props: FieldProps): Element {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;
	const { controlProps, baseControlProps } = useBaseControlProps(baseProps);
	const options = (metaArgs.field.attributes ?? {}) as ColorPickerProps;
	const { copyFormat = 'hex', enableAlpha = true } = options;

	return (
		<BaseControl {...baseControlProps} __nextHasNoMarginBottom>
			<ColorPicker
				{...controlProps}
				color={Convert.toString(postMeta[metaKey], metaArgs.field.separator)}
				onChange={(value) => setPostMeta({ [metaKey]: value ?? '' })}
				copyFormat={copyFormat}
				enableAlpha={enableAlpha}
			/>
		</BaseControl>
	);
}
