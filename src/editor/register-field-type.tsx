/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';

/**
 * Internal dependencies
 */
import type { FieldProps, FieldTypeSettings } from './types';

/**
 * Registers a built-in field type for the post panel.
 *
 * Built-in field types use the same `peroksMetaFieldsColumns.editor.RenderField` filter
 * as custom field types, at an early priority. A filter at the default priority
 * receives the built-in field, and can return it, wrap it or replace it.
 *
 * @param name     The field type.
 * @param settings The field type settings.
 */
export function registerFieldType(name: string, settings: FieldTypeSettings): void {
	const { field: Field } = settings;

	addFilter(
		'peroksMetaFieldsColumns.editor.RenderField',
		`peroks-meta-fields-columns/${name}`,
		(element: Element | null, props: FieldProps) => {
			if (!element && props.fieldType === name) {
				return <Field {...props} />;
			}
			return element;
		},
		5
	);
}
