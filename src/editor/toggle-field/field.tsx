/**
 * WordPress dependencies
 */
import { ToggleControl } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import { Convert } from '../convert';

export default function Field(props: FieldProps) {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;

	// ToggleControl ties its label to its own id: an `id` prop (also from `attributes`) only reaches the input.
	const { id, ...controlProps } = baseProps;

	return (
		<ToggleControl
			{...controlProps}
			__nextHasNoMarginBottom
			label={typeof baseProps.label === 'string' ? baseProps.label : metaArgs.label}
			checked={Convert.toBoolean(postMeta[metaKey])}
			onChange={(value) => setPostMeta({ [metaKey]: value })}
		/>
	);
}
