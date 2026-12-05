/**
 * External dependencies
 */
import { clsx } from 'clsx';

/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import deprecated from '@wordpress/deprecated';
import { Fragment } from '@wordpress/element';
import { applyFilters, filters } from '@wordpress/hooks';
import { sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { FieldProps, RenderFieldsProps } from './types';
import { Convert } from './convert';

/**
 * Renders the fields of a post panel section.
 *
 * Each field renders through the `peroksFieldsColumns.editor.RenderField` filter. The
 * built-in field types add theirs at priority 5 (see register-field-type.tsx), the
 * same way custom field types do. A field without a filter returning an element
 * renders nothing.
 *
 * The filter was called `peroksFieldsColumns.postPanel.RenderField` before 1.22.0. That
 * name still works for backward compatibility: its filters run after the new
 * ones and receive the field they returned, like a filter at a later priority.
 */
export function RenderFields(props: RenderFieldsProps) {
	const { fields, postMeta, setPostMeta } = props;

	// Logged once, and only if something hooks the deprecated name. (hasFilter() is true once a filter has run.)
	if (filters['peroksFieldsColumns.postPanel.RenderField']?.handlers.length) {
		deprecated('peroksFieldsColumns.postPanel.RenderField', {
			since: '1.22.0',
			alternative: 'peroksFieldsColumns.editor.RenderField',
			plugin: 'Fields and Columns',
		});
	}

	return Object.entries(fields).map(([metaKey, args]) => {
		// `attributes` can override any of these defaults (e.g. a custom id/label/help),
		// except className, which extends the computed default instead of replacing it.
		const baseProps: FieldProps['baseProps'] = {
			id: Convert.toKebab(metaKey),
			label: args.label,
			// The description is sanitized in PHP (Utils::kses_description()), like on the classic screens.
			help: args.description ? <span dangerouslySetInnerHTML={{ __html: args.description }} /> : undefined,
			...args.field.attributes,
			className: clsx(
				sprintf('peroks-fields-columns-field %s-field-type', Convert.toKebab(args.field.type)),
				args.field.attributes?.className
			),
		};

		const fieldProps: FieldProps = {
			fieldType: args.field.type,
			value: postMeta[metaKey],
			metaArgs: args,
			metaKey,
			baseProps,
			postMeta,
			setPostMeta,
		};

		let field = applyFilters('peroksFieldsColumns.editor.RenderField', null, fieldProps) as Element | null;

		// Deprecated name, kept for backward compatibility.
		field = applyFilters('peroksFieldsColumns.postPanel.RenderField', field, fieldProps) as Element | null;
		return <Fragment key={metaKey}>{field}</Fragment>;
	});
}
