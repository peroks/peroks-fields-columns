/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import { BaseControl, useBaseControlProps } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { BaseFieldsetProps } from './types';

/**
 * The sibling of core's BaseControl for one field made of several controls, i.e. a date picker or a set of checkboxes:
 * a fieldset with the label of the field as its legend, and the help text as its description.
 *
 * A <label> can only point to a single control, and would replace the accessible name of the one it pointed to.
 */
export function BaseFieldset(props: BaseFieldsetProps): Element {
	const { baseProps, children } = props;
	const { controlProps, baseControlProps } = useBaseControlProps(baseProps);
	// Without a label, BaseControl renders no <label>. It keeps the ID, which the ID of the help text comes from.
	const { label, ...wrapperProps } = baseControlProps;

	return (
		<BaseControl {...wrapperProps} __nextHasNoMarginBottom>
			<fieldset {...controlProps} className="peroks-meta-fields-columns-base-fieldset">
				{label && <BaseControl.VisualLabel as="legend">{label}</BaseControl.VisualLabel>}
				{children}
			</fieldset>
		</BaseControl>
	);
}
