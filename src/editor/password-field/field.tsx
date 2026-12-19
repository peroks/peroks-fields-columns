/**
 * WordPress dependencies
 */
import {
	__experimentalInputControl as InputControl,
	__experimentalInputControlSuffixWrapper as InputControlSuffixWrapper,
	Button,
} from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { seen, unseen } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import { Convert } from '../convert';

/**
 * A password input with a button showing and hiding the password, like core's DataForm password control.
 */
export default function Field(props: FieldProps) {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;
	const [isVisible, setIsVisible] = useState(false);

	return (
		<InputControl
			{...baseProps}
			type={isVisible ? 'text' : 'password'}
			__next40pxDefaultSize
			value={Convert.toString(postMeta[metaKey], metaArgs.field.separator)}
			onChange={(value) => setPostMeta({ [metaKey]: value ?? '' })}
			suffix={
				<InputControlSuffixWrapper variant="control">
					<Button
						icon={isVisible ? unseen : seen}
						onClick={() => setIsVisible(!isVisible)}
						size="small"
						label={
							isVisible
								? __('Hide password', 'peroks-meta-fields-columns')
								: __('Show password', 'peroks-meta-fields-columns')
						}
					/>
				</InputControlSuffixWrapper>
			}
		/>
	);
}
