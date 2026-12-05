/**
 * WordPress dependencies
 */
import { DropdownMenu, BaseControl, useBaseControlProps } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { FieldProps, OptionProps } from '../types';
import { Convert } from '../convert';

const DEFAULT_OPTION: OptionProps = {
	label: __('Default', 'peroks-fields-columns'),
	value: '',
};

function getOption(selected: string | undefined, options: OptionProps[]) {
	return (
		options.find((item) => item.value === String(selected)) ||
		options.find((item) => item.value === '') ||
		DEFAULT_OPTION
	);
}

export default function Field(props: FieldProps) {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;
	const options = metaArgs.field.options || [];
	const { controlProps, baseControlProps } = useBaseControlProps(baseProps);

	if (options.length === 0) {
		return <></>;
	}

	const selected = Convert.toString(postMeta[metaKey], metaArgs.field.separator);
	const option = getOption(selected, options);

	const onClick = (value: string): void => {
		setPostMeta({ [metaKey]: value });
	};

	return (
		<BaseControl {...baseControlProps} __nextHasNoMarginBottom>
			<div className="dropdown-field__container">
				<DropdownMenu
					{...controlProps}
					text={option.label}
					label={option.label}
					controls={options.map((item) => ({
						title: item.label,
						isActive: item.value === selected,
						onClick: () => onClick(item.value),
					}))}
				/>
			</div>
		</BaseControl>
	);
}
