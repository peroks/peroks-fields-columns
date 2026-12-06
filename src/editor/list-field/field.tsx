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
	// TextareaControl labels an ID of its own: one passed in only replaces the textarea's, which leaves it unlabelled.
	const { id, ...controlProps } = baseProps;
	const { separator } = metaArgs.field;

	return (
		<TextareaControl
			{...controlProps}
			__nextHasNoMarginBottom
			value={Convert.toString(postMeta[metaKey], separator)}
			onChange={(value) => setPostMeta({ [metaKey]: value ? value.split(separator) : '' })}
		/>
	);
}
