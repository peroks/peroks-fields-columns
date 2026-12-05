/**
 * External dependencies
 */
import type { ComponentProps } from 'react';

/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import { BaseControl, DateTimePicker, useBaseControlProps } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import { Convert } from '../convert';

export default function Field(props: FieldProps): Element {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;
	const { controlProps, baseControlProps } = useBaseControlProps(baseProps);
	const options = (metaArgs.field.attributes ?? {}) as ComponentProps<typeof DateTimePicker>;
	const { is12Hour = false, dateOrder = 'dmy', startOfWeek = 1 } = options;

	return (
		<BaseControl {...baseControlProps} __nextHasNoMarginBottom>
			<DateTimePicker
				{...controlProps}
				currentDate={Convert.toString(postMeta[metaKey], metaArgs.field.separator)}
				onChange={(value) => setPostMeta({ [metaKey]: value ?? '' })}
				is12Hour={is12Hour}
				dateOrder={dateOrder}
				startOfWeek={startOfWeek}
			/>
		</BaseControl>
	);
}
