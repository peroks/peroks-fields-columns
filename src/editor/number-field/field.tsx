/**
 * WordPress dependencies
 */
import { TextControl } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import { Convert } from '../convert';

export default function Field(props: FieldProps) {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;

	return (
		<TextControl
			{...baseProps}
			type="number"
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			value={Convert.toString(postMeta[metaKey], metaArgs.field.separator)}
			onChange={(value) => setPostMeta({ [metaKey]: value })}
		/>
	);
}
