/**
 * External dependencies
 */
import { clsx } from 'clsx';

/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import { Fragment } from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import { sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { FieldProps, RenderFieldsProps } from './types';
import { Convert } from './convert';

/**
 * Renders the fields of a post panel section.
 *
 * Each field renders through the `peroksMetaFieldsColumns.editor.RenderField` filter. The
 * built-in field types add theirs at priority 5 (see register-field-type.tsx), the
 * same way custom field types do. A field without a filter returning an element
 * renders nothing.
 */
export function RenderFields(props: RenderFieldsProps) {
	const { fields, postMeta, setPostMeta } = props;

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
				sprintf('peroks-meta-fields-columns-field %s-field-type', Convert.toKebab(args.field.type)),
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

		const field = applyFilters('peroksMetaFieldsColumns.editor.RenderField', null, fieldProps) as Element | null;
		return <Fragment key={metaKey}>{field}</Fragment>;
	});
}
