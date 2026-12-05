/**
 * WordPress dependencies
 */
import { CheckboxControl } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import { Convert } from '../convert';

export default function Field(props: FieldProps) {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;

	return (
		<CheckboxControl
			{...baseProps}
			__nextHasNoMarginBottom
			label={typeof baseProps.label === 'string' ? baseProps.label : metaArgs.label}
			checked={Convert.toBoolean(postMeta[metaKey])}
			onChange={(value) => setPostMeta({ [metaKey]: value })}
		/>
	);
}
