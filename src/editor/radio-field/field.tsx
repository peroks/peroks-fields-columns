/**
 * WordPress dependencies
 */
import { RadioControl } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import { Convert } from '../convert';

export default function Field(props: FieldProps) {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;

	// RadioControl (6.6) gives every input an `id` prop (also from `attributes`): let it build its own ids.
	const { id, ...controlProps } = baseProps;

	return (
		<RadioControl
			{...controlProps}
			selected={Convert.toString(postMeta[metaKey], metaArgs.field.separator)}
			options={metaArgs.field.options || []}
			onChange={(value) => setPostMeta({ [metaKey]: value })}
		/>
	);
}
