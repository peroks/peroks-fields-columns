/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { CheckProps, RowProps, SectionProps } from './types';

/** A section of the form: a heading above a table of rows, like the sections of core's settings screens. */
export function Section(props: SectionProps) {
	const { title, children } = props;

	return (
		<>
			<h2 className="title">{title}</h2>
			<table className="form-table" role="presentation">
				<tbody>{children}</tbody>
			</table>
		</>
	);
}

/** One row of a section. */
export function Row(props: RowProps) {
	const { label, htmlFor, required, children } = props;
	const text = required ? (
		<>
			{label} <span className="description">{__('(required)', 'peroks-fields-columns')}</span>
		</>
	) : (
		label
	);

	return (
		<tr>
			<th scope="row">{htmlFor ? <label htmlFor={htmlFor}>{text}</label> : text}</th>
			<td>{children}</td>
		</tr>
	);
}

/** A checkbox with its label. */
export function Check(props: CheckProps) {
	const { id, checked, disabled, onChange, children } = props;

	return (
		<label htmlFor={id} className="peroks-fields-columns-admin-choice">
			<input
				id={id}
				type="checkbox"
				checked={checked}
				disabled={disabled}
				onChange={(event) => onChange(event.target.checked)}
			/>{' '}
			{children}
		</label>
	);
}
