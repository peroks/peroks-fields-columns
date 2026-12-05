/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import { BaseControl, CheckboxControl, useBaseControlProps } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { FieldProps, OptionProps } from '../types';
import { Convert } from '../convert';

export default function Field(props: FieldProps): Element {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;
	const options = metaArgs.field.options || [];
	const { controlProps, baseControlProps } = useBaseControlProps(baseProps);

	if (options.length === 0) {
		return <></>;
	}

	const checked = Convert.toArray(postMeta[metaKey], metaArgs.field.separator);
	const onChange = (value: (string | number)[]) => setPostMeta({ [metaKey]: value });

	const changeHandler = (isChecked: boolean, option: OptionProps) => {
		if (isChecked) {
			const selected = [...checked, option.value];
			const values = options.map((entry) => entry.value);
			onChange(selected.sort((a, b) => values.indexOf(String(a)) - values.indexOf(String(b))));
		} else {
			onChange(checked.filter((value) => value !== option.value));
		}
	};

	return (
		<BaseControl {...baseControlProps} __nextHasNoMarginBottom>
			<div
				{...controlProps}
				role="group"
				aria-label={typeof baseProps.label === 'string' ? baseProps.label : undefined}
			>
				{options.map((option) => (
					<CheckboxControl
						key={option.value}
						__nextHasNoMarginBottom
						label={option.label}
						checked={checked.includes(option.value)}
						onChange={(value) => changeHandler(value, option)}
					/>
				))}
			</div>
		</BaseControl>
	);
}
