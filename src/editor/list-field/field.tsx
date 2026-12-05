/**
 * WordPress dependencies
 */
import { TextareaControl } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import { Convert } from '../convert';

export default function Field(props: FieldProps) {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;
	const { separator } = metaArgs.field;

	return (
		<TextareaControl
			{...baseProps}
			__nextHasNoMarginBottom
			value={Convert.toString(postMeta[metaKey], separator)}
			onChange={(value) => setPostMeta({ [metaKey]: value ? value.split(separator) : '' })}
		/>
	);
}
