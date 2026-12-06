/**
 * External dependencies
 */
import type { ComponentProps } from 'react';

/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import { ColorPicker } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import { BaseFieldset } from '../base-fieldset';
import { Convert } from '../convert';

// ColorPicker is exported through a legacy adapter, so its props are a union of the current and the deprecated shape:
// keep the current one.
type ColorPickerProps = Extract<ComponentProps<typeof ColorPicker>, { enableAlpha?: boolean }>;

export default function Field(props: FieldProps): Element {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;
	const options = (metaArgs.field.attributes ?? {}) as ColorPickerProps;
	const { copyFormat = 'hex', enableAlpha = true } = options;

	return (
		<BaseFieldset baseProps={baseProps}>
			<ColorPicker
				color={Convert.toString(postMeta[metaKey], metaArgs.field.separator)}
				onChange={(value) => setPostMeta({ [metaKey]: value ?? '' })}
				copyFormat={copyFormat}
				enableAlpha={enableAlpha}
			/>
		</BaseFieldset>
	);
}
