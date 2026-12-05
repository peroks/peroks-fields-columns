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

	return (
		<TextareaControl
			{...baseProps}
			__nextHasNoMarginBottom
			value={Convert.toString(postMeta[metaKey], metaArgs.field.separator)}
			onChange={(value) => setPostMeta({ [metaKey]: value })}
		/>
	);
}
